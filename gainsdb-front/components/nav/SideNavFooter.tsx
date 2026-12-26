import Link from "next/link";
import { signOut } from "next-auth/react";

import styles from "./SideNavFooter.module.css";

interface Props {
  onLinkClick?: () => void;
}

/** The page footer's links, shown in the side menu on mobile. */
export default function SideNavFooter({ onLinkClick }: Props) {
  return (
    <div className={styles.links}>
      <Link href="/about" className={styles.link} onClick={onLinkClick}>
        About
      </Link>
      <a
        href="https://divs4u.com"
        target="_blank"
        rel="noopener noreferrer"
        className={`${styles.link} ${styles.corporateLink}`}
        onClick={onLinkClick}
      >
        Divs4U
      </a>
      <button
        type="button"
        className={styles.link}
        onClick={() => signOut({ callbackUrl: "/" })}
      >
        Logout
      </button>
    </div>
  );
}
