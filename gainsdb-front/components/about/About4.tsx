import Image from "next/image";

import styles from "./About.module.css";

interface Props {
  isMobile: boolean;
  width: number;
}

export default function About4(_: Props) {
  return (
    <div className={`${styles.section} ${styles.goal}`}>
      <div className={styles.goalText}>
        <p className={styles.goalParagraph}>
          <span className={styles.lead}>I wanted something simple</span> to make
          sure I was accomplishing my goals, which was to pump more iron than
          the last workout. What began as simple notes in the Samsung notes app
          became this database web app that I can use at the gym to quickly and
          easily log my sets and see my progress immediately.
        </p>
      </div>

      <div className={styles.goalPicture}>
        <Image
          src="/notes_app_2.webp"
          width={300}
          height={400}
          alt="image of note-taking app"
          className={styles.goalImage}
        />
      </div>
      <div className={styles.pageNumber}>
        <span className={styles.pageNumberText}>4/5</span>
      </div>
    </div>
  );
}