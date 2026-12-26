import { useState } from "react";

import { WeightUnits } from "@/constants/weightsAndMeasures";

import pageStyles from "@/app/user/body-weight/page.module.css";
import styles from "./CurrentWeight.module.css";

export default function CurrentWeight() {
  const [currentBodyWeight, setCurrentBodyWeight] = useState<number>();
  const [bodyWeightUnits, setBodyWeightUnits] = useState(WeightUnits.lbs);

  return (
    <>
      <h2 className={pageStyles.sectionHeader}>Current Body Weight</h2>

      <span className={styles.value}>
        {currentBodyWeight ?? "--"} {bodyWeightUnits}
      </span>
    </>
  );
}
