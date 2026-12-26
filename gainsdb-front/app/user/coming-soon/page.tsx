"use client";

import AppSignature from "@/components/AppSignature";
import FeaturesModule from "@/components/coming-soon/FeaturesModule";

import globalStyles from "@/styles/globalStyles.module.css";
import styles from "./page.module.css";

export default function ComingSoon() {
  return (
    <div
      id="coming-soon-page"
      className={`${globalStyles.infoPage} ${styles.comingSoonPage}`}
    >
      <div className="header-container">
        <h1 className={globalStyles.pageHeader}>Coming Soon!</h1>
        <span className={styles.intro}>
          Check out some of the features to be added in future versions
        </span>
      </div>

      <div className={styles.features}>
        <FeaturesModule />
      </div>

      <AppSignature />
    </div>
  );
}
