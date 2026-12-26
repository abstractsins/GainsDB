import WeightChart from "./WeightChart";
import {
  BodyWeightEntry,
  pointsInLastDays,
  splitAtGaps,
  toRollingAverage,
} from "@/utils/bodyWeight";

import styles from "@/app/user/body-weight/page.module.css";

interface Props {
  entries: BodyWeightEntry[];
}

const DAYS = 7;

// With fewer weights than this, the average doesn't say much
const MIN_ENTRIES = 7;

/** The 7-day average on each of the last 7 days. */
export default function RollingWeightChart({ entries }: Props) {
  // A gap of more than a week starts over, so only the latest stretch counts
  const stretches = splitAtGaps(entries);
  const latest = stretches.at(-1) ?? [];

  // Averaged before cutting, so the first days still count the days before them
  const points = pointsInLastDays(toRollingAverage(latest, DAYS), DAYS);
  if (points.length === 0) {
    return (
      <p className={styles.empty}>No weight logged in the last {DAYS} days.</p>
    );
  }

  const missing = MIN_ENTRIES - latest.length;
  if (missing > 0) {
    return (
      <p className={styles.empty}>
        {stretches.length > 1
          ? "Not enough recent data."
          : "Not enough data yet."}{" "}
        Log {missing} more {missing === 1 ? "weight" : "weights"} to see your
        trend.
      </p>
    );
  }

  return (
    <WeightChart
      points={points}
      label="7-day average"
      color="var(--nice-blue)"
    />
  );
}
