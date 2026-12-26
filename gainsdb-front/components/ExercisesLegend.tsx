import { useEffect, useState, useRef } from "react";
import { MdOutlineSort } from "react-icons/md";

import categoryStyles from "@/styles/categoryStyles.module.css";
import cardStyles from "./ExerciseCard.module.css";
import styles from "./ExercisesLegend.module.css";

interface ExerciseLegendProps {
    activeCategoryOverride: string | null;
    onCategorySelect: (category: string) => void;
    onResetExpansion: () => void;
}

export default function ExercisesLegend({ activeCategoryOverride, onCategorySelect, onResetExpansion }: ExerciseLegendProps) {
    const [activeCategory, setActiveCategory] = useState<string | null>(null);
    const [isLegendVisible, setLegendVisible] = useState(false);
    const [isMobile, setIsMobile] = useState<boolean>(window.innerWidth <= 768);
    const legendRef = useRef<HTMLDivElement>(null);

    const categories = ["Upper Body", "Lower Body", "Core", "Cardio", "Other", "All"];

    useEffect(() => {
        if (activeCategoryOverride === null) {
            setActiveCategory(null);
        }

        if (window) {
            window.addEventListener('resize', () => setIsMobile(window.innerWidth <= 768));
        }
    }, [activeCategoryOverride]);

    const normalizedCategory = (category: string) => category.replace(/\s/g, '-').toLowerCase();

    const handleClick = (category: string) => {
        const normalizedCat = normalizedCategory(category);
        setActiveCategory(prev => (prev === normalizedCat ? null : normalizedCat));
        console.log(normalizedCat);
        onCategorySelect(normalizedCat);
        document.querySelectorAll(`.${cardStyles.card}.${cardStyles.active}`).forEach((el) => {
            el.classList.remove(cardStyles.active);
        });
        onResetExpansion();
        setLegendVisible(false);
        if (isLegendVisible) setLegendVisible(false);
    };

    const sortMenu = () => {
        setLegendVisible(prev => prev === true ? false : true);
    }

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (legendRef.current && !legendRef.current.contains(event.target as Node)) {
                setLegendVisible(false);
            }
        }

        // Add event listener when menu is open
        if (isLegendVisible) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isLegendVisible]);

    const filters = categories.map((category) => {
        const name = normalizedCategory(category);

        return (
            <div
                key={category}
                className={`${styles.filter} ${styles[name] ?? ""} ${activeCategory === name ? styles.active : ""}`}
                onClick={() => handleClick(category)}
            >
                <div className={`${styles.square} ${categoryStyles[name] ?? ""}`}></div>
                <div>{category}</div>
            </div>
        );
    });

    return (
        <div className={styles.legend}>
            {isMobile
                ? (
                    <div className={styles.mobileLegend} ref={legendRef}>
                        <label className={styles.sortButton} onClick={sortMenu}>
                            Sort by Category
                            <MdOutlineSort className={styles.sortIcon} />
                        </label>
                        <input
                            onClick={() => handleClick('all')}
                            disabled={!activeCategory}
                            className={`${styles.clearButton} ${activeCategory && activeCategory !== 'all' ? '' : styles.inactive}`}
                            type="button"
                            value="Clear"
                        />
                        <div className={`${styles.menu} ${isLegendVisible ? styles.open : ''}`}>
                            {filters}
                        </div>
                    </div>
                ) : filters
            }
        </div>
    );
}
