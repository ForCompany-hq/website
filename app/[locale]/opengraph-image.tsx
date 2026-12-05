import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { routing } from "@/lib/i18n/routing";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "FOR Academy";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Share image: graphite, blueprint grid, the FOR Academy lockup. Built at build time. */
export default async function OpenGraphImage() {
  const svg = await readFile(join(process.cwd(), "public/brand/logos/for-academy-bone.svg"));
  const logo = `data:image/svg+xml;base64,${svg.toString("base64")}`;
  const grid = "rgba(242, 239, 231, 0.05)";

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
      <img src={logo} width={704} height={118} alt="" />
    </div>,
    size,
  );
}
