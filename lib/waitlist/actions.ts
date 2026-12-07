"use server";

import { hasLocale } from "next-intl";
import { routing } from "@/lib/i18n/routing";
import { saveWaitlistEntry } from "./store";
import {
  HONEYPOT_FIELD,
  isChoice,
  isValidEmail,
  normalizeEmail,
  OTHER,
  OTHER_MAX_LENGTH,
  PROBLEM_MAX_LENGTH,
  QUESTION_KEYS,
  type WaitlistState,
} from "./validate";

/**
 * Server action behind the signup form. Stores the email, the three answers,
 * the optional problem, the page language and the time; nothing else.
 */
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
  const missing = QUESTION_KEYS.filter((q) => !isChoice(q, formData.get(q)));
  if (!isValidEmail(email) || missing.length > 0) {
    return { status: "invalid", missing };
  }

  const field = formData.get("field");
  const stage = formData.get("stage");
  const goal = formData.get("goal");
  if (!isChoice("field", field) || !isChoice("stage", stage) || !isChoice("goal", goal)) {
    return { status: "invalid", missing };
  }

  // The person's own words, kept only for an answer of "other".
  const own = (key: string, answer: string) => {
    const value = formData.get(`${key}_other`);
    if (answer !== OTHER || typeof value !== "string") return null;
    return value.trim().replace(/\s+/g, " ").slice(0, OTHER_MAX_LENGTH) || null;
  };

  const rawProblem = formData.get("problem");
  const problem =
    typeof rawProblem === "string" ? rawProblem.trim().slice(0, PROBLEM_MAX_LENGTH) : "";

  const rawLocale = formData.get("locale");
  const locale = hasLocale(routing.locales, rawLocale) ? rawLocale : routing.defaultLocale;

  const { ok } = await saveWaitlistEntry({
    email,
    locale,
    field,
    stage,
    goal,
    problem: problem || null,
    field_other: own("field", field),
    stage_other: own("stage", stage),
    goal_other: own("goal", goal),
  });
  return { status: ok ? "success" : "error" };
}
