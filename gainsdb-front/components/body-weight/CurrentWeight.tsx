import { WeightUnits } from "@/constants/weightsAndMeasures";
import { BodyWeightEntry, formatDay } from "@/utils/bodyWeight";

import styles from "./CurrentWeight.module.css";

interface Props {
  entry?: BodyWeightEntry;
}

export default function CurrentWeight({ entry }: Props) {
  return (
    <div className={styles.current}>
      <span className={styles.value}>
        {entry?.weightLbs ?? "--"} {WeightUnits.lbs}
      </span>
      {entry && (
        <span className={styles.date}>{formatDay(entry.loggedAt)}</span>
      )}
    </div>
  );
}
