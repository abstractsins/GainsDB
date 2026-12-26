import ExerciseCard from "./ExerciseCard";
import styles from "./ExerciseCards.module.css";

export default function ExercisesLoading() {
    return (
        <>
            <ul className={`${styles.list} ${styles.loading}`}>
                <ExerciseCard
                    key={1}
                    exercise={null}
                    isExpanded={false}
                    setExpandedExerciseId={() => { }}
                    resetInnerExpansion={false}
                    popupData={() => { }}
                />

                <ExerciseCard
                    key={2}
                    exercise={null}
                    isExpanded={false}
                    setExpandedExerciseId={() => { }}
                    resetInnerExpansion={false}
                    popupData={() => { }}
                />

                <ExerciseCard
                    key={3}
                    exercise={null}
                    isExpanded={false}
                    setExpandedExerciseId={() => { }}
                    resetInnerExpansion={false}
                    popupData={() => { }}
                />

                <ExerciseCard
                    key={4}
                    exercise={null}
                    isExpanded={false}
                    setExpandedExerciseId={() => { }}
                    resetInnerExpansion={false}
                    popupData={() => { }}
                />

                <ExerciseCard
                    key={5}
                    exercise={null}
                    isExpanded={false}
                    setExpandedExerciseId={() => { }}
                    resetInnerExpansion={false}
                    popupData={() => { }}
                />

                <ExerciseCard
                    key={6}
                    exercise={null}
                    isExpanded={false}
                    setExpandedExerciseId={() => { }}
                    resetInnerExpansion={false}
                    popupData={() => { }}
                />

                <ExerciseCard
                    key={7}
                    exercise={null}
                    isExpanded={false}
                    setExpandedExerciseId={() => { }}
                    resetInnerExpansion={false}
                    popupData={() => { }}
                />

                <ExerciseCard
                    key={8}
                    exercise={null}
                    isExpanded={false}
                    setExpandedExerciseId={() => { }}
                    resetInnerExpansion={false}
                    popupData={() => { }}
                />

                <ExerciseCard
                    key={9}
                    exercise={null}
                    isExpanded={false}
                    setExpandedExerciseId={() => { }}
                    resetInnerExpansion={false}
                    popupData={() => { }}
                />

                <ExerciseCard
                    key={10}
                    exercise={null}
                    isExpanded={false}
                    setExpandedExerciseId={() => { }}
                    resetInnerExpansion={false}
                    popupData={() => { }}
                />

                <ExerciseCard
                    key={11}
                    exercise={null}
                    isExpanded={false}
                    setExpandedExerciseId={() => { }}
                    resetInnerExpansion={false}
                    popupData={() => { }}
                />

                <ExerciseCard
                    key={12}
                    exercise={null}
                    isExpanded={false}
                    setExpandedExerciseId={() => { }}
                    resetInnerExpansion={false}
                    popupData={() => { }}
                />
            </ul>
        </>
    );
}