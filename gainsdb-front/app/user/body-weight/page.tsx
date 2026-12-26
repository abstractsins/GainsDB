"use client";

import BodyWeightChart from "@/components/body-weight/BodyWeightChart";
import CurrentWeight from "@/components/body-weight/CurrentWeight";
import LogWeight from "@/components/body-weight/LogWeight";
import RollingWeightChart from "@/components/body-weight/RollingWeight";
import { useBodyWeights } from "@/hooks/useBodyWeights";

import globalStyles from "@/styles/globalStyles.module.css";
import styles from "./page.module.css";

const QUICK_LINKS = [
  { label: "Current", id: "current-weight" },
  { label: "Log", id: "log-weight" },
  { label: "Trend", id: "weekly-trend" },
  { label: "Chart", id: "weight-chart" },
];

export default function BodyWeight() {
  const { entries, loading, loadFailed, addWeight, editWeight, deleteWeight } =
    useBodyWeights();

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

      {/* Only shown on mobile, where the sections are stacked */}
      <nav className={styles.quickLinks} aria-label="Sections on this page">
        {QUICK_LINKS.map(({ label, id }) => (
          <a key={id} href={`#${id}`} className={styles.quickLink}>
            {label}
          </a>
        ))}
      </nav>

      {/* page.module.css places the sections, so the order changes with width */}
      <div className={styles.sections}>
        <section
          id="current-weight"
          className={`${styles.section} ${styles.current}`}
        >
          <h2 className={styles.sectionHeader}>Current Body Weight</h2>
          <CurrentWeight entries={message ? [] : entries} />
        </section>

        <section
          id="log-weight"
          className={`${styles.section} ${styles.log}`}
        >
          <h2 className={styles.sectionHeader}>Log Weight</h2>
          <LogWeight
            entries={entries}
            onAdd={addWeight}
            onEdit={editWeight}
            onDelete={deleteWeight}
          />
        </section>

        <section
          id="weekly-trend"
          className={`${styles.section} ${styles.rolling}`}
        >
          <h2 className={styles.sectionHeader}>Weekly Trend</h2>
          {message ? (
            <p className={styles.empty}>{message}</p>
          ) : (
            <RollingWeightChart entries={entries} />
          )}
        </section>

        <section
          id="weight-chart"
          className={`${styles.section} ${styles.chart}`}
        >
          <BodyWeightChart entries={entries} message={message} />
        </section>
      </div>
    </div>
  );
}
