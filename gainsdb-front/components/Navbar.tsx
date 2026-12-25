import { FaUser } from "react-icons/fa"; // FontAwesome icons
import { MdDashboard } from "react-icons/md"; // Material Icons
import { oswald } from "@/lib/fonts";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { RouteSegment } from "@/constants/generalConstants";

import styles from "./Navbar.module.css";

export default function Navbar() {
  const { data: session, status } = useSession();
  const username = session?.user?.name;

  // Until Profile page is released in version
  const profile = false;

  return (
    <>
      {username && (
        <header className={styles.header}>
          {username && (
            <Link
              href={`/${RouteSegment.User}/${RouteSegment.Dashboard}`}
              className="hover:text-blue-300 flex items-center"
            >
              <MdDashboard className="mr-2 text-xl" />
              <h2
                className={`${oswald.className} text-lg font-bold  text-[12pt] sm:text-[14pt] md:text-[16pt] lg:text-[20pt]`}
              >
                Dashboard
              </h2>
            </Link>
          )}

          {profile ? (
            <Link
              href="/dashboard/profile"
              className="hover:text-blue-300 flex items-center"
            >
              <FaUser className="mr-2 text-xl" />
              Profile
            </Link>
          ) : username ? (
            <span>Hi, {username}!</span>
          ) : (
            <span>
              <Link href="/">Login</Link>
            </span>
          )}
        </header>
      )}
    </>
  );
}
