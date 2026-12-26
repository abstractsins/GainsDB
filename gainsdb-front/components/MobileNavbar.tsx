import { useSession } from "next-auth/react";
import Link from "next/link";

import { FaUser } from "react-icons/fa"; // FontAwesome icons
import { MdDashboard } from "react-icons/md";
import { RxHamburgerMenu } from "react-icons/rx";
import { RouteSegment } from "@/constants/generalConstants";

import styles from "./MobileNavbar.module.css";

interface SidebarInfo {
  isMenuActive: boolean;
  setIsMenuActive: (_: boolean) => void;
}

interface Props {
  sidebar: SidebarInfo;
}

export default function Navbar({ sidebar }: Props) {
  const { data: session, status } = useSession();
  const username = session?.user?.name;

  // Until Profile page is released in version
  const profile = false;

  const menuSlide = () =>
    sidebar.isMenuActive
      ? sidebar.setIsMenuActive(false)
      : sidebar.setIsMenuActive(true);

  return (
    <header className={styles.header}>
      {username ? (
        <Link
          href={`/${RouteSegment.User}/${RouteSegment.Dashboard}`}
          className={styles.navLink}
        >
          <MdDashboard className={styles.navLinkIcon} />
          <h2 className={styles.navLinkText}>Dashboard</h2>
        </Link>
      ) : (
        <Link className="link" href={""}>
          Register
        </Link>
      )}

      {profile ? (
        <Link
          href={`/${RouteSegment.User}/${RouteSegment.Profile}`}
          className={styles.navLink}
        >
          <FaUser className={styles.navLinkIcon} />
          Profile
        </Link>
      ) : (
        username && (
          <div className={styles.userBadge}>
            <FaUser className={styles.userIcon} />
            <span className={styles.greeting}>{`Hi, ${username}!`}</span>
          </div>
        )
      )}

      {username ? (
        <div
          // user/layout.tsx looks for "hamburger-menu-container"
          className={`hamburger-menu-container ${styles.menuButton}`}
          onClick={menuSlide}
        >
          {" "}
          <RxHamburgerMenu className={styles.menuIcon} />{" "}
        </div>
      ) : (
        <Link href="/">Login</Link>
      )}
    </header>
  );
}
