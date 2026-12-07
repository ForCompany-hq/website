import type { Locale } from "@/lib/i18n/routing";
import { site } from "@/lib/site";
import type { Topic } from "./validate";

export type ContactMessage = {
  name: string;
  email: string;
  topic: Topic;
  message: string;
  locale: Locale;
};

const TOPIC_NAMES: Record<Topic, string> = {
  academy: "FOR Academy",
  tech: "FOR Tech project",
  partnership: "Partnership",
  other: "Other",
};

/**
 * Delivers one contact message. Server only. Two independent routes, so a
 * message is not lost if one fails:
 * - Saved in the `contact_messages` table (Supabase, RLS on, no public
 *   policies) when SUPABASE_URL and SUPABASE_SECRET_KEY are set.
 * - Emailed to the company address through Resend when RESEND_API_KEY is set,
 *   with Reply-To set to the sender, so answering is one click.
 * Succeeds if at least one configured route worked. With neither configured
 * (local development) it is a stub that reports success.
 */
export async function deliverContactMessage(entry: ContactMessage): Promise<{ ok: boolean }> {
  const routes: Promise<boolean>[] = [];
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY) routes.push(save(entry));
  if (process.env.RESEND_API_KEY) routes.push(email(entry));
  if (!routes.length) return { ok: true };
  const results = await Promise.all(routes);
  return { ok: results.some(Boolean) };
}

async function save(entry: ContactMessage): Promise<boolean> {
  try {
    const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/contact_messages`, {
      method: "POST",
      headers: {
        apikey: process.env.SUPABASE_SECRET_KEY ?? "",
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(entry),
      cache: "no-store",
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function email(entry: ContactMessage): Promise<boolean> {
  const to = process.env.CONTACT_TO ?? site.email;
  if (!to) return false;
  const text = [
    `Topic: ${TOPIC_NAMES[entry.topic]}`,
    `Name: ${entry.name}`,
    `Email: ${entry.email}`,
    `Page language: ${entry.locale}`,
    "",
    entry.message,
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? "FOR website <onboarding@resend.dev>",
        to: [to],
        reply_to: entry.email,
        subject: `[FOR] ${TOPIC_NAMES[entry.topic]}: ${entry.name}`,
        text,
      }),
      cache: "no-store",
    });
    return response.ok;
  } catch {
    return false;
  }
}
