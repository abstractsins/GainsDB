import cardStyles from "@/components/ExerciseCard.module.css";
import listStyles from "@/components/ExerciseCards.module.css";
import styles from "./page.module.css";

const CARDS = [1, 2, 3, 4, 5, 6];

export default function Loading() {
  return (
    <div className={styles.page}>
      <ul className={`${listStyles.list} ${listStyles.loading}`}>
        {CARDS.map((card) => (
          <li key={card} className={cardStyles.card}></li>
        ))}
      </ul>
    </div>
  );
}
