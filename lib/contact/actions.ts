"use server";

import { hasLocale } from "next-intl";
import { routing } from "@/lib/i18n/routing";
import { HONEYPOT_FIELD, isValidEmail, normalizeEmail } from "@/lib/waitlist/validate";
import { deliverContactMessage } from "./store";
import {
  isTopic,
  MESSAGE_MAX_LENGTH,
  NAME_MAX_LENGTH,
  type ContactField,
  type ContactState,
} from "./validate";

function text(formData: FormData, key: string, max: number): string {
  const value = formData.get(key);
  // Line breaks are kept in the message; control characters are dropped.
  return typeof value === "string"
    ? value
        .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
        .trim()
        .slice(0, max)
    : "";
}

/** Server action behind the contact form. */
export async function sendContactMessage(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const honeypot = formData.get(HONEYPOT_FIELD);
  if (typeof honeypot === "string" && honeypot.length > 0) {
    return { status: "success" };
  }

  const name = text(formData, "name", NAME_MAX_LENGTH).replace(/\s+/g, " ");
  const email = normalizeEmail(text(formData, "email", 300));
  const topic = formData.get("topic");
  const message = text(formData, "message", MESSAGE_MAX_LENGTH);

  const problems: ContactField[] = [];
  if (!name) problems.push("name");
  if (!isValidEmail(email)) problems.push("email");
  if (!isTopic(topic)) problems.push("topic");
  if (!message) problems.push("message");
  if (problems.length > 0 || !isTopic(topic)) return { status: "invalid", problems };

  const rawLocale = formData.get("locale");
  const locale = hasLocale(routing.locales, rawLocale) ? rawLocale : routing.defaultLocale;

  const { ok } = await deliverContactMessage({ name, email, topic, message, locale });
  return { status: ok ? "success" : "error" };
}
