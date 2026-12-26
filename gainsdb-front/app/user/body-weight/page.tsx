"use client";

import CurrentWeight from "@/components/body-weight/CurrentWeight";
import LogWeight from "@/components/body-weight/LogWeight";
import RollingWeightChart from "@/components/body-weight/RollingWeight";

import globalStyles from "@/styles/globalStyles.module.css";
import styles from "./page.module.css";

export default function BodyWeight() {
  return (
    <div
      id="body-weight-page"
      className={`${globalStyles.functionPage} ${styles.bodyWeightPage}`}
    >
      <h1 className={globalStyles.pageHeader}>Body Weight</h1>

      {/* page.module.css places the sections, so the order changes with width */}
      <div className={styles.sections}>
        <section className={`${styles.section} ${styles.current}`}>
          <CurrentWeight />
        </section>

        <section className={`${styles.section} ${styles.log}`}>
          <LogWeight />
        </section>

        <section className={`${styles.section} ${styles.rolling}`}>
          <RollingWeightChart />
        </section>

        <section className={`${styles.section} ${styles.chart}`}>
          <h2 className={styles.sectionHeader}>Body Weight Chart</h2>
          <p className={styles.empty}>No weight logged yet.</p>
        </section>
      </div>
    </div>
  );
}
