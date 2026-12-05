import { IBM_Plex_Sans_Arabic, Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";

/** Brand fonts, self-hosted at build time by next/font. Weights follow the brand book. */
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
  // Four static files: preloading them all on every page delayed first paint.
  // Text shows in the fallback at once and swaps when they arrive.
  preload: false,
});

// Inter and Inter Tight are variable fonts: one file each covers every weight.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  // Only the headline font is preloaded; body and label fonts wait their turn.
  preload: false,
});

const interTight = Inter_Tight({
  subsets: ["latin"],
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
