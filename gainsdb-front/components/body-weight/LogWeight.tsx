import { useState } from "react";

import buttonStyles from "@/styles/buttons.module.css";
import styles from "./LogWeight.module.css";

interface Props {
  /** Returns an error message, or null when the weight was saved */
  onSave: (weightLbs: number, loggedAt: string) => Promise<string | null>;
}

// The user's own calendar day, as the YYYY-MM-DD that date inputs use
const today = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};

export default function LogWeight({ onSave }: Props) {
  const [loggedBodyWeight, setLoggedBodyWeight] = useState("");
  const [date, setDate] = useState(today);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const logWeightFormSubmitHandler = async (
    event: React.SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setSaved(false);
    setError(null);

    const saveError = await onSave(Number(loggedBodyWeight), date);

    setSaving(false);
    setError(saveError);
    if (!saveError) {
      setSaved(true);
      setLoggedBodyWeight("");
    }
  };

  const loggedBodyWeightInputChangeHandler = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const newBodyWeightValue = event.target.value;

    if (/^\d*\.?\d{0,2}$/.test(newBodyWeightValue)) {
      setLoggedBodyWeight(newBodyWeightValue);
      setSaved(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={logWeightFormSubmitHandler}>
      <div className={styles.fields}>
        <label className={styles.field}>
          Date
          <input
            type="date"
            value={date}
            max={today()}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </label>
        <label className={styles.field}>
          Weight (lbs)
          <input
            type="number"
            inputMode="decimal"
            value={loggedBodyWeight}
            step={0.01}
            min={0.01}
            max={9999.99}
            onChange={loggedBodyWeightInputChangeHandler}
            required
          />
        </label>
      </div>
      <button
        className={`${buttonStyles.submitButton} ${styles.submit}`}
        type="submit"
        aria-disabled={saving}
      >
        {saving ? "Saving..." : "Log Weight"}
      </button>
      <p className={`${styles.status} ${error ? styles.error : ""}`} role="status">
        {error ?? (saved ? "Saved!" : "")}
      </p>
    </form>
  );
}
