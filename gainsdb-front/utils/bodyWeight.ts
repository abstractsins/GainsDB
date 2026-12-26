export interface BodyWeightEntry {
  id: number;
  weightLbs: number;
  loggedAt: string; // ISO timestamp. A plain date is stored as midnight UTC
}

export interface WeightPoint {
  time: number;
  weight: number;
}

export interface Period {
  start: number;
  end: number;
}

export const DAY_MS = 24 * 60 * 60 * 1000;

/** How far back the full chart goes */
export enum ChartRange {
  Month = "1M",
  ThreeMonths = "3M",
  Year = "1Y",
  All = "All",
}

export const RANGE_DAYS: Record<ChartRange, number> = {
  [ChartRange.Month]: 30,
  [ChartRange.ThreeMonths]: 91,
  [ChartRange.Year]: 365,
  [ChartRange.All]: Infinity,
};

// The user's own calendar day, as midnight UTC like the logged dates
const getToday = () => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
};

/** Keeps the points from the last so many days, with today as the last one */
export const pointsInLastDays = (points: WeightPoint[], days: number) =>
  points.filter((point) => point.time > getToday() - days * DAY_MS);

/** From the first point to today, or to the last point if that's later */
export const periodUntilToday = (points: WeightPoint[]): Period => ({
  start: points[0].time,
  end: Math.max(getToday(), points[points.length - 1].time),
});

// Midnight UTC of the day an entry was logged
const dayOf = (entry: BodyWeightEntry) =>
  Date.parse(entry.loggedAt.slice(0, 10));

const oldestFirst = (entries: BodyWeightEntry[]) =>
  [...entries].sort((a, b) => a.loggedAt.localeCompare(b.loggedAt));

/** Always in UTC. In local time, a plain date would show a day early in the US. */
export const formatDay = (date: string | number, short = false) =>
  new Date(date).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: short ? "numeric" : "short",
    day: "numeric",
    year: short ? "2-digit" : "numeric",
  });

/** The change between two weights with its sign: "+1.2", "−3.2" or "0" */
export const formatChange = (from: number, to: number) => {
  // Rounded, since subtracting decimals can give 3.1999999
  const change = Math.round((to - from) * 100) / 100;
  if (change === 0) return "0";
  return `${change > 0 ? "+" : "−"}${Math.abs(change)}`;
};

/** How long a period is, counting both its first and last day: "25 weeks" */
export const formatDuration = (start: number, end: number) => {
  const days = Math.floor(end / DAY_MS) - Math.floor(start / DAY_MS) + 1;
  const months = days / (365.25 / 12);

  if (days < 14) return `${days} ${days === 1 ? "day" : "days"}`;
  if (days < 182) return `${Math.round(days / 7)} weeks`;
  if (Math.round(months) < 24) return `${Math.round(months)} months`;
  return `${Number((months / 12).toFixed(1))} years`;
};

/** A period with its length: "Jul 14, 2015 – Sep 16, 2015 (9 weeks)" */
export const formatPeriod = (start: number, end: number) =>
  `${formatDay(start)} – ${formatDay(end)} (${formatDuration(start, end)})`;

/**
 * Makes a period longer or shorter around a time in it, or around its middle.
 * It stays inside the limits: at an edge it moves over instead of losing length.
 */
export const resizePeriod = (
  period: Period,
  factor: number,
  limits: Period,
  around = (period.start + period.end) / 2,
): Period => {
  const oldLength = period.end - period.start;
  const length = Math.min(oldLength * factor, limits.end - limits.start);
  const position = (around - period.start) / oldLength; // 0 to 1, stays the same
  const start = Math.min(
    Math.max(around - position * length, limits.start),
    limits.end - length,
  );
  return { start, end: start + length };
};

/** Moves a period in time without leaving the limits */
export const movePeriod = (
  period: Period,
  distance: number,
  limits: Period,
): Period => {
  const move = Math.min(
    Math.max(distance, limits.start - period.start),
    limits.end - period.end,
  );
  return { start: period.start + move, end: period.end + move };
};

const TICK_STEPS = [1, 2, 4, 7, 14, 28, 61, 91, 182, 365, 730];

/**
 * Dates for a chart's axis. They're the same dates wherever the period starts,
 * so they move along with the line.
 */
export const getTicks = ({ start, end }: Period) => {
  const days = (end - start) / DAY_MS;
  const step =
    DAY_MS *
    (TICK_STEPS.find((s) => days / s <= 6) ?? TICK_STEPS[TICK_STEPS.length - 1]);

  const ticks: number[] = [];
  for (let t = Math.ceil(start / step) * step; t <= end; t += step) {
    ticks.push(t);
  }
  return ticks;
};

/** Every entry as a chart point, oldest first */
export const toWeightPoints = (entries: BodyWeightEntry[]): WeightPoint[] =>
  oldestFirst(entries).map((entry) => ({
    time: Date.parse(entry.loggedAt),
    weight: entry.weightLbs,
  }));

/**
 * The highest and lowest points. If a weight was reached more than once, the
 * most recent time counts.
 */
export const findHighAndLow = (points: WeightPoint[]) => {
  const high = points.reduce((a, b) => (b.weight >= a.weight ? b : a));
  const low = points.reduce((a, b) => (b.weight <= a.weight ? b : a));

  return { high, low };
};

/**
 * The point closest to a year before a time, or undefined when there's none
 * within a month of that day.
 */
export const findYearBefore = (points: WeightPoint[], time: number) => {
  const date = new Date(time);
  const target = date.setUTCFullYear(date.getUTCFullYear() - 1);
  const distance = (point: WeightPoint) => Math.abs(point.time - target);

  return points
    .filter((point) => distance(point) <= 30 * DAY_MS)
    .sort((a, b) => distance(a) - distance(b))[0];
};

/**
 * Splits the entries, oldest first, wherever two neighbours are more than a
 * week apart. The last stretch holds the most recent entries.
 */
export const splitAtGaps = (entries: BodyWeightEntry[], maxGapDays = 7) => {
  const stretches: BodyWeightEntry[][] = [];
  let previousDay = -Infinity;

  oldestFirst(entries).forEach((entry) => {
    const day = dayOf(entry);
    if (day - previousDay > maxGapDays * DAY_MS) stretches.push([]);
    stretches[stretches.length - 1].push(entry);
    previousDay = day;
  });

  return stretches;
};

/**
 * One point per logged day: the average of everything logged that day and in
 * the six days before it. Days without an entry are skipped, not counted as 0.
 */
export const toRollingAverage = (
  entries: BodyWeightEntry[],
  days = 7,
): WeightPoint[] => {
  const sorted = oldestFirst(entries);
  const points: WeightPoint[] = [];
  let start = 0;
  let sum = 0;

  sorted.forEach((entry, i) => {
    const day = dayOf(entry);
    sum += entry.weightLbs;

    while (dayOf(sorted[start]) <= day - days * DAY_MS) {
      sum -= sorted[start].weightLbs;
      start++;
    }

    // Wait for the day's last entry
    if (i + 1 < sorted.length && dayOf(sorted[i + 1]) === day) return;

    const average = sum / (i - start + 1);
    points.push({ time: day, weight: Math.round(average * 10) / 10 });
  });

  return points;
};
