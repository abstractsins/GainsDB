import listStyles from "@/components/WorkoutHistory/WorkoutHistoryList.module.css";
import glanceStyles from "@/components/WorkoutHistory/WorkoutCardGlance.module.css";
import styles from "./loading.module.css";

const CARDS = [1, 2, 3, 4];
const EXERCISES = [1, 2, 3];

export default function Loading() {
  return (
    <ul className={listStyles.workoutList}>
      {CARDS.map((card) => (
        <li key={card} className={styles.card}>
          <div className={styles.header}>
            <span className={styles.day}></span>
          </div>
          <div className={glanceStyles.body}>
            <ul className={glanceStyles.exerciseList}>
              {EXERCISES.map((exercise) => (
                <li
                  key={exercise}
                  className={`${glanceStyles.exercise} ${styles.exercise}`}
                ></li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ul>
  );
}
