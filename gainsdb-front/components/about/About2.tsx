import { FaGithub } from "react-icons/fa";

import Link from "next/link";
import StackAnimation from "./StackAnimation";

import styles from "./About.module.css";

interface Props {
    isMobile: boolean,
    width: number
}

export default function About2({ isMobile }: Props) {


    return (
        <div className={`${styles.section} ${styles.techStack}`}>
            <div className={styles.techStackBody}>
                <div className={styles.techStackText}>

                    <ul className={styles.techList}>
                        <span className={`${styles.lead} ${styles.techListTitle}`}>
                            Tech Stack
                            <Link href="https://github.com/abstractsins/GainsDB" target="new" title="Github repo" className={styles.githubLink}>
                                <FaGithub className={styles.githubIcon} />
                            </Link>
                        </span>
                        <li className={styles.techListItem}><span className={styles.listLead}>Frontend</span> Next.js (React + TypeScript), Recharts for data visualization, GSAP for animations.</li>
                        <li className={styles.techListItem}><span className={styles.listLead}>Backend</span> Node.js with Express, PostgreSQL for database management.</li>
                        <li className={styles.techListItem}><span className={styles.listLead}>Authentication</span> Secure login system with JWT-based authentication.</li>
                        <li className={styles.techListItem}><span className={styles.listLead}>Hosting & Deployment</span> Cloud-hosted with Vercel and Railway for scalability and accessibility.</li>
                    </ul>

                </div>
                <div className={styles.techStackAnimation}>
                    <StackAnimation />
                </div>
            </div>
            <div className={styles.pageNumber}><span className={styles.pageNumberText}>2/5</span></div>
        </div>
    )
}