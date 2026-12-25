// Self-hosted so production builds don't depend on Google Fonts responses.
// The .woff2 files are variable fonts (latin subset).
import localFont from "next/font/local";

export const inter = localFont({
  src: "../styles/fonts/inter-latin.woff2",
  weight: "400",
  display: "swap",
});

export const oswald = localFont({
  variable: "--oswald",
  src: [
    { path: "../styles/fonts/oswald-latin.woff2", weight: "400" },
    { path: "../styles/fonts/oswald-latin.woff2", weight: "700" },
  ],
  display: "swap",
});

export const tourney = localFont({
  variable: "--tourney",
  src: [
    { path: "../styles/fonts/tourney-latin.woff2", weight: "400" },
    { path: "../styles/fonts/tourney-latin.woff2", weight: "700" },
  ],
  display: "swap",
});

export const robotoSlab = localFont({
  variable: "--roboto-slab",
  src: [
    { path: "../styles/fonts/roboto-slab-latin.woff2", weight: "400" },
    { path: "../styles/fonts/roboto-slab-latin.woff2", weight: "600" },
  ],
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
