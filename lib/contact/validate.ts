/** Shared by the contact form (client) and its server action. */

export const TOPICS = ["academy", "tech", "partnership", "other"] as const;
export type Topic = (typeof TOPICS)[number];

export const NAME_MAX_LENGTH = 100;
export const MESSAGE_MAX_LENGTH = 2000;

export function isTopic(value: unknown): value is Topic {
  return typeof value === "string" && (TOPICS as readonly string[]).includes(value);
}

export type ContactField = "name" | "email" | "topic" | "message";

export type ContactState = {
  status: "idle" | "success" | "invalid" | "error";
  /** Fields that are empty or wrong. */
  problems?: ContactField[];
};
