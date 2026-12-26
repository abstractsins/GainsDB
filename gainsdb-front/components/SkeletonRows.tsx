import styles from "./SkeletonRows.module.css";

interface Props {
  count: number;
}

/** Pulsing grey bars that fill their container while its content loads. */
export default function SkeletonRows({ count }: Props) {
  return (
    <div className={styles.rows}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={styles.row}></div>
      ))}
    </div>
  );
}
