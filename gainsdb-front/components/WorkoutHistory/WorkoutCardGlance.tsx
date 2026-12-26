import { DateObj } from "@/types/types";

import { toTitleCase } from "@/utils/utils";

import categoryStyles from "@/styles/categoryStyles.module.css";
import styles from "./WorkoutCardGlance.module.css";

interface Props {
  exercises: DateObj;
  clickHandler: (e: React.MouseEvent<HTMLLIElement>) => void;
}

export default function WorkoutCardGlance({ exercises, clickHandler }: Props) {
  return (
    <div className={styles.body}>
      <ul className={styles.exerciseList}>
        {exercises.exercises.map((exe, index) => {
          return (
            <li
              key={index}
              className={`${styles.exercise} ${categoryStyles[exe[1]] ?? ""} ${styles[exe[1]] ?? ""}`}
              onClick={clickHandler}
            >
              {toTitleCase(exe[0])}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
