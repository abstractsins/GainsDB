import { useSession } from "next-auth/react";
import Link from "next/link";

import { Oswald } from "next/font/google";

import { FaUser } from "react-icons/fa"; // FontAwesome icons
import { MdDashboard } from "react-icons/md";
import { RxHamburgerMenu } from "react-icons/rx";
import { RouteSegment } from "@/constants/generalConstants";

interface SidebarInfo {
  isMenuActive: boolean;
  setIsMenuActive: (_: boolean) => void;
}

interface Props {
  sidebar: SidebarInfo;
}

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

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
    <header className="mobile-nav-header">
      {username ? (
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
      ) : (
        <Link className="link" href={""}>
          Register
        </Link>
      )}

      {profile ? (
        <Link
          href={`/${RouteSegment.User}/${RouteSegment.Profile}`}
          className="hover:text-blue-300 flex items-center"
        >
          <FaUser className="mr-2 text-xl" />
          Profile
        </Link>
      ) : (
        username && (
          <div className="flex items-center gap-2 rounded-md border border-[var(--lightGray2)] bg-[var(--charcoal-blue-dark)] px-2 py-1">
            <FaUser className="rounded-full border border-[var(--upper-body)] bg-[var(--near-black)] p-1 text-[1.25rem] text-[var(--upper-body)]" />
            <span className="text-[11pt]">{`Hi, ${username}!`}</span>
          </div>
        )
      )}

      {username ? (
        <div className="hamburger-menu-container" onClick={menuSlide}>
          {" "}
          <RxHamburgerMenu className="text-[20pt]" />{" "}
        </div>
      ) : (
        <Link className="link" href="/">
          Login
        </Link>
      )}
    </header>
  );
}
