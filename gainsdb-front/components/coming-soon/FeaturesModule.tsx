import { FaUser } from "react-icons/fa"

import styles from "./FeaturesModule.module.css";

export default function FeaturesModule() {
    return (
        <>
            <div className={styles.feature}>
                <h2 className={styles.title}>⚙️ Settings</h2>
                <ul className={styles.list}>
                    <li className={styles.listItem}>Choose between themes like light mode and dark mode</li>
                    <li className={styles.listItem}>Choose your preferred unit system (e.g., lbs or kgs)</li>
                </ul>
            </div>

            <div className={styles.feature}>
                <h2 className={styles.title}><FaUser className={styles.titleIcon} /> Profile Page</h2>
                <ul className={styles.list}>
                    <li className={styles.listItem}>Change password</li>
                    <li className={styles.listItem}>Set a custom nickname</li>
                    <li className={styles.listItem}>State goals and reflect on progress</li>
                    <li className={styles.listItem}>Avatars and badges</li>
                </ul>
            </div>

            <div className={styles.feature}>
                <h2 className={styles.title}>📈 More Charts</h2>
                <ul className={styles.list}>
                    <li className={styles.listItem}>Compare different exercises</li>
                    <li className={styles.listItem}>More in-depth analysis</li>
                </ul>
            </div>
        </>
    )
}