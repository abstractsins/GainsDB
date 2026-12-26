import styles from "./SuggestionLI.module.css";

export default function SuggestionSkeleton() {

    return (
        <div className={`${styles.suggestion} ${styles.skeleton}`}> </div>
    );
}


