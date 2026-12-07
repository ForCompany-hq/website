import type { Locale } from "@/lib/i18n/routing";
import type { FIELDS, GOALS, STAGES } from "./validate";

export type WaitlistEntry = {
  email: string;
  locale: Locale;
  field: (typeof FIELDS)[number];
  stage: (typeof STAGES)[number];
  goal: (typeof GOALS)[number];
  problem: string | null;
  field_other: string | null;
  stage_other: string | null;
  goal_other: string | null;
};

/**
 * Saves one signup (email, answers, optional problem). Server only.
 *
 * With SUPABASE_URL and SUPABASE_SECRET_KEY set, inserts into the `waitlist`
 * table through Supabase's REST API (no client library needed). The table has
 * RLS on and no public policies, so only this server-side key can write to it.
 * A duplicate email is ignored, and the caller still reports success, so the
 * form never reveals who has signed up.
 *
 * Without those variables (local development, previews before setup) it is a
 * stub: it stores and logs nothing and reports success.
 */
export async function saveWaitlistEntry(entry: WaitlistEntry): Promise<{ ok: boolean }> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    return { ok: true };
  }

  try {
    const response = await fetch(`${url}/rest/v1/waitlist?on_conflict=email`, {
      method: "POST",
      headers: {
        apikey: key,
        "Content-Type": "application/json",
        Prefer: "resolution=ignore-duplicates,return=minimal",
      },
      body: JSON.stringify(entry),
      cache: "no-store",
    });
    return { ok: response.ok };
  } catch {
    return { ok: false };
  }
}
