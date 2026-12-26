import styles from "./AppSignature.module.css";

/** App version and release date, shown at the bottom of a page. */
export default function AppSignature() {
  const version = process.env.NEXT_PUBLIC_VERSION ?? "dev";
  const releaseDate = process.env.NEXT_PUBLIC_RELEASE_DATE ?? "TBD";

  return (
    <div className={styles.footer}>
      <span className={styles.signature}>
        {`GainsDB v${version}, released ${releaseDate}`}
      </span>
    </div>
  );
}
