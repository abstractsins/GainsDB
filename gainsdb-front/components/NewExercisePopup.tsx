"use client";

import { RiCloseLargeFill } from "react-icons/ri";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useWaiter } from "@/contexts/WaiterContext";
import { WaiterMessage } from "./Waiter";
import buttonStyles from "@/styles/buttons.module.css";
import styles from "./exercises/ExercisePopup.module.css";

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function NewExercisePopup({ visible, onClose }: Props) {
  const { data: session } = useSession();
  const [error, setError] = useState<unknown>();
  const [entryValue, setEntryValue] = useState<string>("");
  const [waiting, setWaiting] = useState(false);
  const userId = session?.user?.id || localStorage.getItem("userId");

  if (!visible) return null;
  if (error) console.log(error);

  const server = process.env.NEXT_PUBLIC_BACKEND || `http://localhost:5000`;

  const { setWaiter } = useWaiter();

  const submitNewExercise = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!entryValue) return;
    setWaiting(true);
    const token = session?.user?.authToken || localStorage.getItem("token");
    if (!token) {
      setError("No authentication session found. Please log in.");
      setWaiting(false);
      return;
    }

    try {
      const body = {
        name: entryValue,
        userId: userId,
      };
      const response = await fetch(`${server}/api/user/${userId}/exercises`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorData = await response.json();
        setWaiting(false);
        throw new Error(errorData.message || "Failed to post exercise");
      }

      onClose();
    } catch (error: any) {
      setWaiting(false);
      console.error("Error fetching exercises:", error.message);
      setError(error.message);
    }
  };

  const inputHandler = (e: React.ChangeEvent<HTMLInputElement>) =>
    setEntryValue(e.target.value.trim());

  useEffect(() => {
    if (waiting) {
      setWaiter(WaiterMessage.Submitting);
    }
  }, [waiting]);

  return (
    <div className={`${styles.popup} ${styles.newExercise}`}>
      <div className={styles.header}>
        <h2 className={styles.title}>Enter New Exercise</h2>
        <span>You will only see your own exercises</span>
      </div>
      <form onSubmit={submitNewExercise}>
        <input
          type="text"
          className={styles.nameInput}
          id="new-exercise-name"
          required
          autoFocus
          placeholder="exercise name..."
          onChange={inputHandler}
        />
      </form>
      <div className={styles.footer}>
        <button
          type="submit"
          className={styles.submitButton}
          disabled={waiting}
          onClick={submitNewExercise}
        >
          Submit
        </button>
      </div>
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
