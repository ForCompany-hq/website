/** Shared by the form (client) and the server action. */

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

export type WaitlistStatus = "idle" | "success" | "invalid" | "error";

export type WaitlistState = { status: WaitlistStatus };

/** Name of the hidden field bots fill in and people never see. */
export const HONEYPOT_FIELD = "company";
