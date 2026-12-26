import { toTitleCase } from "@/utils/utils";

import { RiCloseFill } from "react-icons/ri";

import { SetArr } from "@/types/types";
import { useEffect } from "react";

import buttonStyles from "@/styles/buttons.module.css";
import categoryStyles from "@/styles/categoryStyles.module.css";
import styles from "./WorkoutCardDetails.module.css";

interface Props {
  exerciseName: string | null;
  exerciseData: SetArr | null;
  exerciseCategory: string | null;
  onClose: () => void;
}

export default function WorkoutCardDetails({
  exerciseName,
  exerciseData,
  exerciseCategory,
  onClose,
}: Props) {
  useEffect(() => {
    console.log("WorkoutCardDetails received new exerciseData:", exerciseData);
  }, [exerciseData]);

  // No category means it's shown inside an exercise card
  const variantStyles =
    exerciseCategory === null
      ? styles.embedded
      : (categoryStyles[exerciseCategory] ?? "");
  const hasDarkText =
    exerciseCategory === "core" || exerciseCategory === "cardio";

  return (
    <div
      className={`${styles.details} ${variantStyles} ${hasDarkText ? styles.darkText : ""}`}
    >
      {exerciseCategory !== null && (
        <span className={styles.exerciseName}>
          {" "}
          {toTitleCase(exerciseName || undefined)}{" "}
        </span>
      )}
      <button
        type="button"
        className={`${buttonStyles.closeButton} ${styles.closeButton}`}
        onClick={onClose}
        aria-label="Close"
      >
        <RiCloseFill />
      </button>
      {/* <button onClick={onClose}>close</button> */}
      <ul className={styles.sets}>
        {exerciseData?.map((set) => {
          const order = set[0];
          const weight = set[1];
          const weightUnit = " lbs";
          const reps = set[2];
          const repUnit = ` rep${set[2] != 1 ? "s" : ""}`;

          return (
            <li className={styles.set} key={order}>
              <span className={styles.setOrder}>
                {order +
                  (order == 1
                    ? "st"
                    : order == 2
                      ? "nd"
                      : order == 3
                        ? "rd"
                        : "th")}
                :
              </span>
              <span className={styles.setValue}>{Number(weight)}</span>
              <span className={styles.unit}>{weightUnit}</span>
              <span className={styles.times}>x</span>
              <span className={styles.setValue}>{reps}</span>
              <span className={styles.unit}>{repUnit}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
