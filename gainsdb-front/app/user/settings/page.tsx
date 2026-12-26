import AppSignature from "@/components/AppSignature";

import globalStyles from "@/styles/globalStyles.module.css";
import styles from "./page.module.css";

export default function Settings() {
  return (
    <div id="settings-page" className={styles.page}>
      <h1 className={globalStyles.pageHeader}>Settings</h1>

      <div className={styles.body}>
        <div className={styles.module}>
          <h2 className={styles.moduleTitle}>Color Theme</h2>
        </div>

        <div className={styles.module}>
          <h2 className={styles.moduleTitle}>units</h2>
        </div>
      </div>

      <AppSignature />
    </div>
  );
}
