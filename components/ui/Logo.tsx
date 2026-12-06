import Image from "next/image";

/** Logo files copied from hq/brand/project/assets/Logos. Never retype the wordmark. */
const LOGOS = {
  for: { file: "for-logo", width: 321.18, height: 100, alt: "FOR" },
  academy: { file: "for-academy", width: 703.67, height: 118, alt: "FOR Academy" },
  tech: { file: "for-tech", width: 555.32, height: 118, alt: "FOR Tech" },
} as const;

export type LogoUnit = keyof typeof LOGOS;
/** `graphite` ink for bone grounds, `bone` ink for graphite grounds. */
export type LogoInk = "graphite" | "bone";

type LogoProps = {
  unit?: LogoUnit;
  ink?: LogoInk;
  /** Rendered height in px. Keep the full logo at least 80px wide. */
  height?: number;
  /** Override the alt text, or pass "" when a visible label already names it. */
  alt?: string;
  priority?: boolean;
  className?: string;
};

export function Logo({
  unit = "for",
  ink = "graphite",
  height = 28,
  alt,
  priority = false,
  className,
}: LogoProps) {
  const logo = LOGOS[unit];
  const width = Math.round((logo.width / logo.height) * height);
  return (
    <Image
      src={`/brand/logos/${logo.file}-${ink}.svg`}
      alt={alt ?? logo.alt}
      width={width}
      height={height}
      priority={priority}
      unoptimized
      className={className}
    />
  );
}
