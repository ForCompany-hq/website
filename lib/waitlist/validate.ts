/** Shared by the forms (client) and the server actions. */

export const EMAIL_MAX_LENGTH = 254;

// Deliberately simple: one @, no spaces, a dot in the domain. The real check is the
// confirmation email we send later.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidEmail(value: string): boolean {
  return value.length > 0 && value.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(value);
}

/*
 * The signup questions. The values match the database's check constraints
 * (public.waitlist); the wording lives in messages under join.form.
 */
export const FIELDS = [
  "computer_engineering",
  "computer_science",
  "information_systems",
  "engineering",
  "science",
  "not_university",
  "other",
] as const;

export const STAGES = [
  "years_1_2",
  "years_3_4",
  "years_5_plus",
  "graduate",
  "employed",
  "self_learning",
  "other",
] as const;

export const GOALS = [
  "ai_job",
  "own_project",
  "current_work",
  "research",
  "understand",
  "other",
] as const;

export const QUESTIONS = { field: FIELDS, stage: STAGES, goal: GOALS } as const;
export type Question = keyof typeof QUESTIONS;
export const QUESTION_KEYS = Object.keys(QUESTIONS) as Question[];

export const PROBLEM_MAX_LENGTH = 600;

/** "Other" on any question opens a short line for the person's own words. */
export const OTHER = "other";
export const OTHER_MAX_LENGTH = 100;

export function isChoice<Q extends Question>(
  question: Q,
  value: unknown,
): value is (typeof QUESTIONS)[Q][number] {
  return typeof value === "string" && (QUESTIONS[question] as readonly string[]).includes(value);
}

export type WaitlistStatus = "idle" | "success" | "invalid" | "error";

/** invalid: the email is wrong, or `missing` lists unanswered questions. */
export type WaitlistState = { status: WaitlistStatus; missing?: Question[] };

/** Name of the hidden field bots fill in and people never see. */
export const HONEYPOT_FIELD = "company";
