import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** Locale-aware Link, usePathname and getPathname (paths without the locale prefix). */
export const { Link, usePathname, getPathname } = createNavigation(routing);
