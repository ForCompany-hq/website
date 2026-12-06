/**
 * Compile-time check that ar.json and en.json have exactly the same keys.
 * `npm run typecheck` fails if a key is missing from either file.
 */
import type ar from "@/messages/ar.json";
import type en from "@/messages/en.json";

type SameShape<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

export const messagesMatch: SameShape<typeof ar, typeof en> = true;
