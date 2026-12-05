import { IBM_Plex_Sans_Arabic, Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";

/** Brand fonts, self-hosted at build time by next/font. Weights follow the brand book. */
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
  // Only the headline fonts (Inter Tight, Plex Arabic) are preloaded: body and
  // label fonts are not in the largest first paint, so they wait their turn.
  preload: false,
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-inter-tight",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
});

export const fontVariables = [plexArabic, inter, interTight, jetbrainsMono]
  .map((font) => font.variable)
  .join(" ");
