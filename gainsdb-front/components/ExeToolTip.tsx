import styles from "./ExeToolTip.module.css";

const ExeToolTip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className={styles.tooltip}>
                <p>{`${label}`}</p>
                <p className={styles.volume}>{`Volume: ${payload[0].value}`}</p>
            </div>
        );
    }
    return null;
};

export default ExeToolTip