"use server";

import { hasLocale } from "next-intl";
import { routing } from "@/lib/i18n/routing";
import { saveWaitlistEntry } from "./store";
import { HONEYPOT_FIELD, isValidEmail, normalizeEmail, type WaitlistState } from "./validate";

/** Server action behind the waitlist form. Stores only email, language and time. */
export async function joinWaitlist(
  _previous: WaitlistState,
  formData: FormData,
): Promise<WaitlistState> {
  // A filled honeypot means a bot: pretend it worked, store nothing.
  const honeypot = formData.get(HONEYPOT_FIELD);
  if (typeof honeypot === "string" && honeypot.length > 0) {
    return { status: "success" };
  }

  const rawEmail = formData.get("email");
  const email = typeof rawEmail === "string" ? normalizeEmail(rawEmail) : "";
  if (!isValidEmail(email)) {
    return { status: "invalid" };
  }

  const rawLocale = formData.get("locale");
  const locale = hasLocale(routing.locales, rawLocale) ? rawLocale : routing.defaultLocale;

  const { ok } = await saveWaitlistEntry({ email, locale });
  return { status: ok ? "success" : "error" };
}
