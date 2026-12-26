// TODO
// hook up WorkoutCardDetails component

"use client";

import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { normalizeDate } from "@/utils/utils";
import ExerciseVolumeChart from "./ExerciseVolumeChart";
import { useSession } from "next-auth/react";
import { toTitleCase } from "@/utils/utils";

import WorkoutCardDetails from "./WorkoutHistory/WorkoutCardDetails";
import { SetArr, Sets } from "../types/types";
import {
  ContentTypeAppJson,
  FetchMethods,
  HttpResponseCodes,
  ResponseLikeObject,
} from "@/constants/fetchConstants";
import { ErrorKey, useErrorReporter } from "@/contexts/ErrorContext";

import SkeletonRows from "./SkeletonRows";
import categoryStyles from "@/styles/categoryStyles.module.css";
import styles from "./ExerciseCard.module.css";

interface Exercise {
  id: number;
  name: string;
  category: string;
  last_logged_date: string;
}

interface WorkoutSet {
  set_order: number;
  weight: number;
  reps: number;
}

interface LatestWorkoutSet extends WorkoutSet {
  user_id: number;
  workout_date: Date;
  workout_id: number;
}

type LatestWorkoutResponse = LatestWorkoutSet[];

interface WorkoutEntry {
  workout_id: number;
  workout_date: Date;
}

interface WorkoutData extends WorkoutEntry {
  sets: WorkoutSet[];
}

interface Props {
  exercise: Exercise | null;
  isExpanded: boolean;
  setExpandedExerciseId: (exerciseId: number | null) => void;
  resetInnerExpansion: boolean;
  popupData: (popup: boolean, id: string) => void;
}

// Width of an open card on desktop, including padding and border
const OPEN_CARD_WIDTH = 702;

// Picks the side with room for the open card. With room on neither side
// (one column), the card gets no class and opens in place.
const setOpenDirection = (card: HTMLElement) => {
  card.classList.remove(styles.openRight, styles.openLeft);
  if (!card.parentElement) return;

  const cardBox = card.getBoundingClientRect();
  const listBox = card.parentElement.getBoundingClientRect();

  if (cardBox.left + OPEN_CARD_WIDTH <= listBox.right) {
    card.classList.add(styles.openRight);
  } else if (cardBox.right - OPEN_CARD_WIDTH >= listBox.left) {
    card.classList.add(styles.openLeft);
  }
};

const ExerciseCard: React.FC<Props> = ({
  exercise,
  isExpanded: isThisExpanded,
  setExpandedExerciseId,
  resetInnerExpansion,
  popupData,
}: Props) => {
  const { handleResponseError, handleNoToken } = useErrorReporter();

  const [workoutData, setWorkoutData] = useState<WorkoutData>();
  const [loading, setLoading] = useState(false);
  const [isExpanded2, setIsExpanded2] = useState(false);
  const { data: session } = useSession();
  const userId = session?.user?.id || localStorage.getItem("userId");
  const server = process.env.NEXT_PUBLIC_BACKEND;
  const [isExpanded, setIsExpanded] = useState(false);
  const [logExerciseId, setLogExererciseId] = useState<string>("0");
  const [formattedData, setFormattedData] = useState<SetArr | null>([]);
  const cardRef = useRef<HTMLLIElement>(null);
  const closedHeight = useRef(0);

  // Long names or many sets make the open card taller. The CSS subtracts the
  // extra height from the bottom margin, so the rows below don't move.
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const extraHeight = isThisExpanded
      ? Math.max(0, card.offsetHeight - closedHeight.current)
      : 0;
    card.style.setProperty("--extra-height", `${extraHeight}px`);
  }, [isThisExpanded, loading, workoutData, formattedData]);

  useEffect(() => {
    if (!isThisExpanded) {
      setExpandedExerciseId(null);
      setIsExpanded(false);
      setIsExpanded2(false);
    } else {
      setIsExpanded(true);
    }
  }, [isThisExpanded]);

  useEffect(() => {
    if (workoutData && workoutData.sets) {
      setFormattedData([
        ...workoutData.sets.map((set: WorkoutSet) => [
          set.set_order,
          set.weight,
          set.reps,
        ]),
      ]);
    }
  }, [workoutData]);

  const token = session?.user?.authToken || localStorage.getItem("token");
  if (!token) {
    handleNoToken();
    return;
  }

  const mapWorkoutToLocalObj = (data: LatestWorkoutResponse): WorkoutData => {
    const workout_date = data[0].workout_date;
    const workout_id = data[0].workout_id;
    const sets: WorkoutSet[] = data.map((set) => {
      return {
        set_order: set.set_order,
        weight: set.weight,
        reps: set.reps,
      };
    });

    return { sets, workout_date, workout_id };
  };

  const handleClick = async (e: React.MouseEvent<HTMLElement>) => {
    console.log(`${exercise?.name} clicked`);

    // Clicks on the chart shouldn't close the card
    if ((e.target as HTMLElement).closest(`.${styles.chartArea}`)) {
      e.stopPropagation();
      return;
    }

    setIsExpanded2(false);

    setLoading(true);

    const clickedLi = e.currentTarget;

    setTimeout(function () {
      clickedLi.scrollIntoView({ behavior: "smooth", block: "start" });
      // document.body.style.transform = 'translateY(0)';
    }, 300);

    const name = clickedLi?.getAttribute("data-name")
      ? `${clickedLi.getAttribute("data-name")}`
      : "null";
    setLogExererciseId(name);

    clickedLi.classList.remove(styles.withChart);

    if (isExpanded) {
      setExpandedExerciseId(null);
      setIsExpanded(false);
      setIsExpanded2(false);
      console.log(clickedLi);
      clickedLi.classList.toggle(styles.active);
      return;
    } else {
      // console.log(`setExpandedExerciseId(null);`);
      setIsExpanded(true);
      setExpandedExerciseId(null);
      if (exercise) setTimeout(() => setExpandedExerciseId(exercise.id), 300);
    }

    // Remove 'active' class from all sibling <li> elements
    document
      .querySelectorAll(`.${styles.card}.${styles.active}`)
      .forEach((el) => el.classList.remove(styles.active));

    if (exercise && Number(setExpandedExerciseId) == exercise.id) {
      setExpandedExerciseId(null);
      clickedLi.classList.remove(styles.active);
      return;
    } else {
      closedHeight.current = clickedLi.offsetHeight;
      setOpenDirection(clickedLi);
      clickedLi.classList.add(styles.active);
    }

    if (exercise) {
      const response = await fetch(
        `${server}/api/user/${userId}/exercises/${exercise.id}/latest-workout`,
        {
          method: FetchMethods.GET,
          headers: {
            ...ContentTypeAppJson,
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        handleResponseError({
          response: response as ResponseLikeObject,
          key: ErrorKey.LatestWorkout,
          exercise: exercise.name,
        });

        return;
      }

      const data: LatestWorkoutResponse = await response.json();
      const mappedData = mapWorkoutToLocalObj(data);

      setWorkoutData(mappedData);

      setFormattedData(
        data.map((set: WorkoutSet) => [set.set_order, set.weight, set.reps]),
      );
    }
    setLoading(false);
  };

  const moreClickHandler = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    if (workoutData) {
      console.log((e.target as HTMLElement).closest("li"));

      const clickedLi = (e.target as HTMLElement).closest("li");
      if ((clickedLi as HTMLElement).classList.contains(styles.withChart)) {
        (clickedLi as HTMLElement).classList.remove(styles.withChart);
      } else {
        (clickedLi as HTMLElement).classList.add(styles.withChart);
      }

      if (isExpanded2) {
        setIsExpanded2(false);
        return;
      } else {
        if (exercise) setExpandedExerciseId(exercise.id);
        setTimeout(() => setIsExpanded2(true), 300);
      }
    }
  };

  const launchPopupLog = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    event.preventDefault();
    popupData(true, logExerciseId);
  };

  const category = exercise?.category ?? "";

  return (
    <li
      ref={cardRef}
      id={`${exercise?.id}`}
      data-name={`${exercise?.name.replace(/\s/g, "-")}`}
      className={`${styles.card} ${categoryStyles[category] ?? ""} ${styles[category] ?? ""}`}
      onClick={handleClick}
    >
      <div className={styles.top}>
        <div className={styles.summary}>
          <h2 className={styles.name}>{toTitleCase(exercise?.name)}</h2>
          {isThisExpanded && (
            <div className={styles.buttons}>
              <button
                className={styles.button}
                onClick={launchPopupLog}
              >{`Log`}</button>
              <button
                className={styles.button}
                onClick={moreClickHandler}
              >{`${isExpanded2 ? "Less..." : "Chart..."}`}</button>
            </div>
          )}
          {/* //! for non logged exercises */}
          <span className={styles.lastLogged}>
            {exercise && formattedData ? (
              <>Last logged: {normalizeDate(exercise.last_logged_date, true)}</>
            ) : (
              <>Not logged yet</>
            )}
          </span>
        </div>

        {isThisExpanded && (
          <div className={styles.latestWorkout}>
            {loading ? (
              <SkeletonRows count={5} />
            ) : workoutData ? (
              <>
                {exercise && (
                  <WorkoutCardDetails
                    key={JSON.stringify(formattedData)}
                    exerciseName={toTitleCase(exercise.name)}
                    exerciseData={formattedData}
                    exerciseCategory={null}
                    onClose={() => {
                      setIsExpanded(false);
                    }}
                  />
                )}
              </>
            ) : (
              <p>No recent workout found for this exercise.</p>
            )}
          </div>
        )}
      </div>
      {isExpanded2 && (
        <div key={isExpanded2 ? "open" : "closed"} className={styles.chartArea}>
          <div className={styles.chartBackground}>
            {exercise && <ExerciseVolumeChart exerciseId={exercise.id} />}
          </div>
        </div>
      )}
    </li>
  );
};

export default ExerciseCard;
