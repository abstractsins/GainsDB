import { useState } from "react";
import { MdDeleteOutline, MdEdit } from "react-icons/md";

import { WeightUnits } from "@/constants/weightsAndMeasures";
import { BodyWeightEntry, formatChange, formatDay } from "@/utils/bodyWeight";

import styles from "./RecentWeights.module.css";

interface Props {
  /** Newest first */
  entries: BodyWeightEntry[];
  editingId?: number;
  disabled: boolean;
  onEdit: (entry: BodyWeightEntry) => void;
  onDelete: (id: number) => Promise<void>;
}

const RECENT_COUNT = 3;

export default function RecentWeights({
  entries,
  editingId,
  disabled,
  onEdit,
  onDelete,
}: Props) {
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  if (entries.length === 0) return null;

  const confirmDelete = async (id: number) => {
    if (deleting) return;
    setDeleting(true);
    await onDelete(id);
    setDeleting(false);
    setConfirmingId(null);
  };

  return (
    <div className={styles.recent}>
      <h3 className={styles.header}>Recent</h3>
      <ul className={styles.list}>
        {entries.slice(0, RECENT_COUNT).map((entry, i) => {
          const previous = entries[i + 1];
          const day = formatDay(entry.loggedAt);
          const weight = `${entry.weightLbs} ${WeightUnits.lbs}`;

          if (entry.id === confirmingId) {
            return (
              <li key={entry.id} className={styles.row}>
                <span className={styles.question}>Delete {weight}?</span>
                <button
                  className={`${styles.button} ${styles.delete}`}
                  type="button"
                  disabled={deleting}
                  onClick={() => confirmDelete(entry.id)}
                >
                  {deleting ? "Deleting..." : "Delete"}
                </button>
                <button
                  className={styles.button}
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmingId(null)}
                  autoFocus
                >
                  Cancel
                </button>
              </li>
            );
          }

          return (
            <li
              key={entry.id}
              className={`${styles.row} ${entry.id === editingId ? styles.editing : ""}`}
            >
              <span className={styles.date}>
                {formatDay(entry.loggedAt, true)}
              </span>
              <strong className={styles.weight}>{weight}</strong>
              <span className={styles.change}>
                {previous && formatChange(previous.weightLbs, entry.weightLbs)}
              </span>
              <button
                className={styles.iconButton}
                type="button"
                disabled={disabled || deleting}
                onClick={() => onEdit(entry)}
                aria-label={`Edit ${weight} on ${day}`}
              >
                <MdEdit aria-hidden />
              </button>
              <button
                className={styles.iconButton}
                type="button"
                disabled={disabled || deleting}
                onClick={() => setConfirmingId(entry.id)}
                aria-label={`Delete ${weight} on ${day}`}
              >
                <MdDeleteOutline aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
