import { useState } from "react";

import pageStyles from "@/app/user/body-weight/page.module.css";
import buttonStyles from "@/styles/buttons.module.css";
import styles from "./LogWeight.module.css";

export default function LogWeight() {
  const [loggedBodyWeight, setLoggedBodyWeight] = useState("");

  const logWeightFormSubmitHandler = (
    event: React.SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
  };

  const loggedBodyWeightInputChangeHandler = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const newBodyWeightValue = event.target.value;

    if (/^\d*\.?\d{0,2}$/.test(newBodyWeightValue)) {
      setLoggedBodyWeight(newBodyWeightValue);
    }
  };

  return (
    <>
      <h2 className={pageStyles.sectionHeader}>Log Weight</h2>

      <form className={styles.form} onSubmit={logWeightFormSubmitHandler}>
        <div className={styles.fields}>
          <label className={styles.field}>
            Date
            <input type="date" />
          </label>
          <label className={styles.field}>
            Weight (lbs)
            <input
              type="number"
              inputMode="decimal"
              value={loggedBodyWeight}
              step={0.01}
              min={0}
              onChange={loggedBodyWeightInputChangeHandler}
            />
          </label>
        </div>
        <button
          className={`${buttonStyles.submitButton} ${styles.submit}`}
          type="submit"
        >
          Log Weight
        </button>
      </form>
    </>
  );
}
