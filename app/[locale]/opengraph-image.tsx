import { ImageResponse } from "next/og";
import { BAR, WORDMARK_PATH, WORDMARK_TRANSFORM } from "@/lib/brand/wordmark";
import { routing } from "@/lib/i18n/routing";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "FOR";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Share image: the FOR logo as a spec drawing on the blueprint grid, as in the hero. */
export default function OpenGraphImage() {
  const grid = "rgba(242, 239, 231, 0.05)";
  const line = "#6e6b62";
  const barEnd = BAR.x + BAR.width;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-38 -46 480 190" width="960" height="380">
  <g stroke="${line}" stroke-width="0.5" fill="none">
    <line x1="-38" y1="100" x2="440" y2="100"/>
    <line x1="-12" y1="0" x2="-12" y2="100"/><line x1="-17" y1="0" x2="-7" y2="0"/><line x1="-17" y1="100" x2="-7" y2="100"/>
    <line x1="${BAR.x - 10}" y1="-22" x2="${BAR.x - 10}" y2="-10"/><line x1="${BAR.x}" y1="-22" x2="${BAR.x}" y2="-10"/><line x1="${BAR.x - 10}" y1="-16" x2="${BAR.x}" y2="-16"/>
    <line x1="${BAR.x}" y1="110" x2="${BAR.x}" y2="122"/><line x1="${barEnd}" y1="110" x2="${barEnd}" y2="122"/><line x1="${BAR.x}" y1="116" x2="${barEnd}" y2="116"/>
    <line x1="-7" y1="0" x2="${barEnd + 20}" y2="0" stroke-dasharray="1.5 2"/>
  </g>
  <path fill="#F2EFE7" transform="${WORDMARK_TRANSFORM}" d="${WORDMARK_PATH}"/>
  <rect fill="#FF4B1F" x="${BAR.x}" y="${BAR.y}" width="${BAR.width}" height="${BAR.height}"/>
</svg>`;
  const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#121311",
        backgroundImage: `linear-gradient(${grid} 1px, transparent 1px), linear-gradient(90deg, ${grid} 1px, transparent 1px)`,
        backgroundSize: "40px 40px",
      }}
    >
      <img src={src} width={960} height={380} alt="" />
    </div>,
    size,
  );
}
