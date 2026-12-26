import SuggestionBoard from "@/components/coming-soon/SuggestionBoard"
import SuggestionForm from "./SuggestionForm";
import { useState } from "react";

import styles from "./SuggestionModule.module.css";

export default function SuggestionModule() {
    const [refresh, setRefresh] = useState(false);
    const refreshSuggestions = () => setRefresh((prev) => !prev);

    return (
        <div className={styles.suggestions}>
            <section className={styles.panel}>
                <h2 className={styles.title}>Have a suggestion or comment?</h2>
                <SuggestionForm onSubmission={refreshSuggestions}/>
            </section>

            <section className={styles.panel}>
                <SuggestionBoard trigger={refresh}/>
            </section>
        </div>)
}