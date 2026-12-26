import WeightChart from "./WeightChart";
import {
  BodyWeightEntry,
  splitAtGaps,
  toRollingAverage,
  WeightPoint,
} from "@/utils/bodyWeight";

import styles from "@/app/user/body-weight/page.module.css";

interface Props {
  entries: BodyWeightEntry[];
}

// A stretch of weights shorter than this isn't enough for a useful average
const MIN_ENTRIES = 7;

export default function RollingWeightChart({ entries }: Props) {
  // A gap of more than a week starts a new stretch, which needs its own data
  const stretches = splitAtGaps(entries);
  const missing = MIN_ENTRIES - (stretches.at(-1)?.length ?? 0);

  const points: WeightPoint[] = [];
  stretches
    .filter((stretch) => stretch.length >= MIN_ENTRIES)
    .forEach((stretch) => {
      const last = points.at(-1);
      if (last) points.push({ time: last.time + 1, weight: null });
      points.push(...toRollingAverage(stretch));
    });

  return (
    <>
      {points.length > 0 && (
        <WeightChart
          points={points}
          label="7-day average"
          color="var(--nice-blue)"
        />
      )}

      {missing > 0 && (
        <p className={styles.empty}>
          {stretches.length > 1
            ? "Not enough recent data."
            : "Not enough data yet."}{" "}
          Log {missing} more {missing === 1 ? "weight" : "weights"} to{" "}
          {points.length > 0 ? "update" : "see"} your average.
        </p>
      )}
    </>
  );
}
