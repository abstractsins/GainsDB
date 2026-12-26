"use client";

import CurrentWeight from "@/components/body-weight/CurrentWeight";
import LogWeight from "@/components/body-weight/LogWeight";
import RollingWeightChart from "@/components/body-weight/RollingWeight";
import WeightChart from "@/components/body-weight/WeightChart";
import { useBodyWeights } from "@/hooks/useBodyWeights";
import { toWeightPoints } from "@/utils/bodyWeight";

import globalStyles from "@/styles/globalStyles.module.css";
import styles from "./page.module.css";

export default function BodyWeight() {
  const { entries, loading, loadFailed, addWeight } = useBodyWeights();

  // Shown in place of the charts
  let message: string | null = null;
  if (loading) message = "Loading...";
  else if (loadFailed) message = "Couldn't load your weights.";
  else if (entries.length === 0) message = "No weight logged yet.";

  return (
    <div
      id="body-weight-page"
      className={`${globalStyles.functionPage} ${styles.bodyWeightPage}`}
    >
      <h1 className={globalStyles.pageHeader}>Body Weight</h1>

      {/* page.module.css places the sections, so the order changes with width */}
      <div className={styles.sections}>
        <section className={`${styles.section} ${styles.current}`}>
          <h2 className={styles.sectionHeader}>Current Body Weight</h2>
          <CurrentWeight entry={message ? undefined : entries[0]} />
        </section>

        <section className={`${styles.section} ${styles.log}`}>
          <h2 className={styles.sectionHeader}>Log Weight</h2>
          <LogWeight onSave={addWeight} />
        </section>

        <section className={`${styles.section} ${styles.rolling}`}>
          <h2 className={styles.sectionHeader}>7-Day Rolling Average</h2>
          {message ? (
            <p className={styles.empty}>{message}</p>
          ) : (
            <RollingWeightChart entries={entries} />
          )}
        </section>

        <section className={`${styles.section} ${styles.chart}`}>
          <h2 className={styles.sectionHeader}>Body Weight Chart</h2>
          {message ? (
            <p className={styles.empty}>{message}</p>
          ) : (
            <WeightChart
              points={toWeightPoints(entries)}
              label="Weight"
              color="var(--upper-body)"
            />
          )}
        </section>
      </div>
    </div>
  );
}
