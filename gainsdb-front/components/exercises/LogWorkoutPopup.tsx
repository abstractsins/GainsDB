"use client";

import { RiCloseLargeFill } from "react-icons/ri";
import { useSession } from "next-auth/react";
import { ReactHTMLElement, useState } from "react";
import NewWorkoutFormContainer from "@/components/NewWorkoutFormContainer";
import buttonStyles from "@/styles/buttons.module.css";
import styles from "./ExercisePopup.module.css";

interface Props {
  visible: boolean;
  exeId: string;
  onClose: () => void;
}

export default function NewExercisePopup({ visible, onClose, exeId }: Props) {
  if (!visible) return null;
  const { data: session, status } = useSession();
  const [error, setError] = useState();
  const [entryValue, setEntryValue] = useState<string>("");
  const userId = session?.user?.id || localStorage.getItem("userId");

  return (
    <div className={`${styles.popup} ${styles.logWorkout}`}>
      <h2 className={styles.logWorkoutTitle}>Log a set</h2>
      <NewWorkoutFormContainer
        onClose={onClose}
        visible={visible}
        exerciseName={exeId}
      />
      <button
        type="button"
        className={`${buttonStyles.closeButton} ${styles.closeButton}`}
        aria-label="Close"
        onClick={onClose}
      >
        <RiCloseLargeFill />
      </button>
    </div>
  );
}
