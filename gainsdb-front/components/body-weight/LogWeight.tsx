import { useRef, useState } from "react";

import type { WeightChanges } from "@/hooks/useBodyWeights";
import { BodyWeightEntry, formatDay } from "@/utils/bodyWeight";
import RecentWeights from "./RecentWeights";

import buttonStyles from "@/styles/buttons.module.css";
import styles from "./LogWeight.module.css";

// These return an error message, or null when it worked
interface Props {
  /** Newest first */
  entries: BodyWeightEntry[];
  onAdd: (weightLbs: number, loggedAt: string) => Promise<string | null>;
  onEdit: (id: number, changes: WeightChanges) => Promise<string | null>;
  onDelete: (id: number) => Promise<string | null>;
}

// The user's own calendar day, as the YYYY-MM-DD that date inputs use
const today = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};

// The day an entry was logged, as YYYY-MM-DD
const loggedDay = (entry: BodyWeightEntry) => entry.loggedAt.slice(0, 10);

export default function LogWeight({
  entries,
  onAdd,
  onEdit,
  onDelete,
}: Props) {
  const [loggedBodyWeight, setLoggedBodyWeight] = useState("");
  const [date, setDate] = useState(today);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState<BodyWeightEntry | null>(null);
  const weightInput = useRef<HTMLInputElement>(null);

  // Logging twice a day is allowed, but it's usually a mistake
  const sameDay = entries.find(
    (entry) => loggedDay(entry) === date && entry.id !== editing?.id,
  );

  let status = "";
  if (error) status = error;
  else if (saved) status = "Saved!";
  else if (sameDay) {
    status = `You already logged ${sameDay.weightLbs} lbs on ${formatDay(sameDay.loggedAt)}.`;
  }

  const startEditing = (entry: BodyWeightEntry) => {
    setEditing(entry);
    setDate(loggedDay(entry));
    setLoggedBodyWeight(String(entry.weightLbs));
    setError(null);
    setSaved(false);
    weightInput.current?.focus();
  };

  const stopEditing = () => {
    setEditing(null);
    setDate(today());
    setLoggedBodyWeight("");
    setError(null);
  };

  const deleteEntry = async (id: number) => {
    setSaved(false);
    setError(null);

    const deleteError = await onDelete(id);
    if (!deleteError && editing?.id === id) stopEditing();
    setError(deleteError);
  };

  const logWeightFormSubmitHandler = async (
    event: React.SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setSaved(false);
    setError(null);

    const weightLbs = Number(loggedBodyWeight);
    const saveError = editing
      ? await onEdit(editing.id, {
          weightLbs,
          // Left out when it's the same day, to keep the time it was logged
          loggedAt: date === loggedDay(editing) ? undefined : date,
        })
      : await onAdd(weightLbs, date);

    setSaving(false);
    setError(saveError);
    if (!saveError) {
      if (editing) stopEditing();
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
    <>
      <form className={styles.form} onSubmit={logWeightFormSubmitHandler}>
        <div className={styles.fields}>
          <label className={styles.field}>
            Date
            <input
              type="date"
              value={date}
              max={today()}
              onChange={(event) => {
                setDate(event.target.value);
                setSaved(false);
              }}
              required
            />
          </label>
          <label className={styles.field}>
            Weight (lbs)
            <input
              ref={weightInput}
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
        <div className={styles.buttons}>
          <button
            className={`${buttonStyles.submitButton} ${styles.submit}`}
            type="submit"
            aria-disabled={saving}
          >
            {saving ? "Saving..." : editing ? "Save" : "Log Weight"}
          </button>
          {editing && !saving && (
            <button
              className={styles.cancel}
              type="button"
              onClick={stopEditing}
            >
              Cancel
            </button>
          )}
        </div>
        <p
          className={[
            styles.status,
            error && styles.error,
            !error && !saved && styles.warning,
          ]
            .filter(Boolean)
            .join(" ")}
          role="status"
        >
          {status}
        </p>
      </form>

      <RecentWeights
        entries={entries}
        editingId={editing?.id}
        disabled={saving}
        onEdit={startEditing}
        onDelete={deleteEntry}
      />
    </>
  );
}
