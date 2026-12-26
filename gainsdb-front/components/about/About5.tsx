import Link from "next/link";

import styles from "./About.module.css";

interface Props {
  isMobile: boolean;
  width: number;
}

export default function About3({ isMobile }: Props) {
  return (
    <div className={`${styles.section} ${styles.showcase}`}>
      <div className={styles.showcaseBody}>
        <p>
          <span className={styles.lead}>This project showcases</span> my full-stack
          development skills, including building a modern, interactive UI,``
          designing RESTful APIs, and implementing secure authentication and
          database management.
        </p>
        <p className={styles.contact}>
          Check out my other projects or drop me a message at
          <Link
            href="https://divs4u.com"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.contactLink}
          >
            Divs4U
          </Link>
        </p>
      </div>
      <div className={styles.pageNumber}>
        <span className={styles.pageNumberText}>5/5</span>
      </div>
    </div>
  );
}
