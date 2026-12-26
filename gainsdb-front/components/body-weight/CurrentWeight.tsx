import { MdStar } from "react-icons/md";

import { WeightUnits } from "@/constants/weightsAndMeasures";
import {
  BodyWeightEntry,
  findHighAndLow,
  findYearBefore,
  formatChange,
  formatDay,
  toWeightPoints,
} from "@/utils/bodyWeight";

import styles from "./CurrentWeight.module.css";

interface Props {
  /** Newest first */
  entries: BodyWeightEntry[];
}

export default function CurrentWeight({ entries }: Props) {
  const current = entries[0];

  return (
    <div className={styles.current}>
      <span className={styles.value}>
        {current?.weightLbs ?? "--"} {WeightUnits.lbs}
      </span>
      {current && (
        <span className={styles.date}>{formatDay(current.loggedAt)}</span>
      )}
      {entries.length > 1 && <Comparisons entries={entries} />}
    </div>
  );
}

/** How the current weight compares with the lowest, highest and last year's */
function Comparisons({ entries }: Props) {
  const weight = entries[0].weightLbs;
  const points = toWeightPoints(entries);
  const { high, low } = findHighAndLow(points);
  const yearBefore = findYearBefore(points, Date.parse(entries[0].loggedAt));

  // Nothing to compare while every weight is the same
  if (high.weight === low.weight) return null;

  const changes = [
    { name: "from your high", since: weight < high.weight && high },
    { name: "past year", since: yearBefore },
  ];

  return (
    <>
      {weight === low.weight ? (
        <span className={styles.lowest}>
          <MdStar aria-hidden /> Lowest ever
        </span>
      ) : (
        <span className={styles.aboveLowest}>
          {Number((weight - low.weight).toFixed(2))} {WeightUnits.lbs} above
          your lowest
        </span>
      )}

      <ul className={styles.changes}>
        {changes.map(
          ({ name, since }) =>
            since && (
              <li key={name}>
                <strong className={styles.change}>
                  {formatChange(since.weight, weight)} {WeightUnits.lbs}
                </strong>
                <span>{name}</span>
                <span className={styles.since}>
                  {since.weight} on {formatDay(since.time)}
                </span>
              </li>
            ),
        )}
      </ul>
    </>
  );
}
