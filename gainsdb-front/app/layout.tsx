// FONTS
import { Inter, Oswald, Roboto_Slab, Tourney } from "next/font/google";

// TYPES
import type { Metadata } from "next";

// CONTEXT
import { WaiterProvider } from "@/contexts/WaiterContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { MobileProvider } from "@/contexts/MobileContext";

// ANALYTICS
import { Analytics } from "@vercel/analytics/next";

// COMPONENTS
import Footer from "@/components/Footer";

// PROVIDERS
import SessionProvider from "@/components/SessionProvider";

// STYLES
import "@/styles/tokens.css";
import "@/styles/global.css";
import exercisesStyles from "@/styles/exercisesStyles.module.css";
import historyStyles from "@/styles/historyStyles.module.css";
import dashboardStyles from "@/styles/dashboardStyles.module.css";
import settingsStyles from "@/styles/settingsStyles.module.css";
import comingSoonStyles from "@/styles/comingSoonStyles.module.css";
import responsiveSharedStyles from "@/styles/responsiveSharedStyles.module.css";
import aboutLegacyStyles from "@/styles/aboutLegacyStyles.module.css";
import styles from "./layout.module.css";
import { PopupProvider } from "@/contexts/PopupContext";

const inter = Inter({
  subsets: ["latin"],
  weight: "400",
});

const oswald = Oswald({
  variable: "--oswald",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "block",
});

const tourney = Tourney({
  variable: "--tourney",
  subsets: ["latin"],
  weight: ["100", "300", "400", "700"],
  display: "block",
});

const robotoSlab = Roboto_Slab({
  variable: "--roboto-slab",
  subsets: ["latin"],
  weight: ["100", "300", "400", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "GainsDB",
  description: "Track your workouts efficiently",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon-16x16.png"
        />
        <link rel="manifest" href="/webmanifest.json" />
      </head>
      <body
        className={`${exercisesStyles.scope} ${historyStyles.scope} ${dashboardStyles.scope} ${settingsStyles.scope} ${comingSoonStyles.scope} ${responsiveSharedStyles.scope} ${aboutLegacyStyles.scope} ${styles.LandingBody} ${robotoSlab.variable} ${tourney.variable} ${oswald.variable} ${inter.className} antialiased relative`}
      >
        <MobileProvider>
          <SessionProvider>
            <AuthProvider>
              <PopupProvider>
                <WaiterProvider>{children}</WaiterProvider>
              </PopupProvider>
              <Analytics />
              <Footer />
            </AuthProvider>
          </SessionProvider>
        </MobileProvider>
      </body>
    </html>
  );
}
