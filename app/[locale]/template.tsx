import type { ReactNode } from "react";

/**
 * Re-mounts on every navigation. The bar runs across the top of the page as it
 * arrives: the logo's blank opening, as in the motion logo. Decorative only.
 * (The page itself rises in from SectionMotion.)
 */
export default function PageTemplate({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="page-bar" aria-hidden="true" />
      {children}
    </>
  );
}
