import Image from "next/image";
import weightsImg from "@/public/weights.webp"
import globalStyles from "@/styles/globalStyles.module.css";
import styles from "./page.module.css";

export default function Charts() {
    return (
        <div id="charts-page">
            <h1 className={globalStyles.pageHeader}>Charts</h1>
            <span className={styles.comingSoon}>Coming Soon!</span>
            <div className={styles.imageContainer}>
                <Image
                    className={styles.image}
                    src={weightsImg}
                    alt="closeup of barbell weight"
                    width={800}
                    height={500}
                />
            </div>
        </div>
    );
}