import Image from "next/image";

import styles from "./About.module.css";

interface Props {
  isMobile: boolean;
  width: number;
}

export default function About3(_: Props) {
  return (
    <div className={`${styles.section} ${styles.origin}`}>
      <div className={styles.originText}>
        <p className={styles.originParagraph}>
          <span className={styles.lead}>This app originally started</span> as a
          desktop Java application that would sync the gym records on my phone
          with a local directory. I then had a script that would parse the
          plaintext notes with REGEX and chart the values using Google charts.
        </p>
      </div>
      <div className={styles.originPicture}>
        <Image
          src="/java_app_2.png"
          width={550}
          height={350}
          alt="image of app window"
          className={styles.originImage}
        />
      </div>
      <div className={styles.pageNumber}>
        <span className={styles.pageNumberText}>3/5</span>
      </div>
    </div>
  );
}
