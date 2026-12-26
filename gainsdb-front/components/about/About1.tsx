import styles from "./About.module.css";

interface Props {
    isMobile: boolean,
    width: number
}

export default function About1({ isMobile }: Props) {

    return (
        <div className={`${styles.section} ${styles.overview}`}>
            <div className={styles.overviewText}>
                <p>
                    <span className={styles.lead}>This web application </span>is designed to help users log, visualize, and analyze their workout progress over time. The app provides an intuitive interface for tracking exercises, viewing interactive charts, and gaining insights into strength and endurance improvements.
                </p>
            </div>

            <div className={styles.overviewFeatures}>
                <ul className={styles.featureList}>
                    <li className={styles.featureListItem}><span className={styles.listLead}>Workout Logging</span> Easily input exercises, sets, reps, and weights.</li>
                    <li className={styles.featureListItem}><span className={styles.listLead}>Interactive Charts</span> Visualize progress with dynamic graphs powered by Recharts.</li>
                    <li className={styles.featureListItem}><span className={styles.listLead}>Secure Authentication</span> Protect user data with secure login and session management.</li>
                    <li className={styles.featureListItem}><span className={styles.listLead}>Cloud-Based Storage</span> Access workout history from anywhere.</li>
                </ul>
            </div>

            <div className={styles.pageNumber}><span className={styles.pageNumberText}>1/5</span></div>
        </div>
    )
}