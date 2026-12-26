import { ChartRange } from "@/utils/bodyWeight";

import styles from "./RangePicker.module.css";

interface Props {
  range: ChartRange | null; // null when none of them applies
  onChange: (range: ChartRange) => void;
}

/** Sets how far back the Body Weight Chart goes. */
export default function RangePicker({ range, onChange }: Props) {
  return (
    <div className={styles.picker} role="group" aria-label="Chart range">
      {Object.values(ChartRange).map((option) => (
        <button
          key={option}
          type="button"
          className={`${styles.option} ${option === range ? styles.selected : ""}`}
          aria-pressed={option === range}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
