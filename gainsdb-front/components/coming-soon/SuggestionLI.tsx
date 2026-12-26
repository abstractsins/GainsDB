import { normalizeDate } from "@/utils/utils";

import styles from "./SuggestionLI.module.css";

interface Props {
    id: string;
    date: string;
    name: string;
    suggestion: string;
}

export default function Suggestion({ id, date, name, suggestion }: Props) {

    date = normalizeDate(date, false);

    return (
        <div className={styles.suggestion} id={id}>
            <div className={styles.header}>
                <span className={styles.username}>{name}</span>
                <span className={styles.date}>{date}</span>
            </div>
            <div>
                <p>{suggestion}</p>
            </div>
        </div>
    );
}