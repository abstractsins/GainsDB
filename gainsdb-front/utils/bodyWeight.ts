export interface BodyWeightEntry {
  id: number;
  weightLbs: number;
  loggedAt: string; // ISO timestamp. A plain date is stored as midnight UTC
}

export interface WeightPoint {
  time: number;
  weight: number | null; // null breaks the line
}

const DAY_MS = 24 * 60 * 60 * 1000;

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

/** Every entry as a chart point, oldest first */
export const toWeightPoints = (entries: BodyWeightEntry[]): WeightPoint[] =>
  oldestFirst(entries).map((entry) => ({
    time: Date.parse(entry.loggedAt),
    weight: entry.weightLbs,
  }));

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
