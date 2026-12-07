"use client";

import { useActionState, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ChoiceGroup } from "@/components/ui/ChoiceGroup";
import { Field } from "@/components/ui/Field";
import { TextArea } from "@/components/ui/TextArea";
import { sendContactMessage } from "@/lib/contact/actions";
import {
  MESSAGE_MAX_LENGTH,
  NAME_MAX_LENGTH,
  TOPICS,
  type ContactField,
  type ContactState,
} from "@/lib/contact/validate";
import type { Locale } from "@/lib/i18n/routing";
import {
  EMAIL_MAX_LENGTH,
  HONEYPOT_FIELD,
  isValidEmail,
  normalizeEmail,
} from "@/lib/waitlist/validate";
import styles from "./JoinForm.module.css";

export type ContactCopy = {
  name: string;
  email: string;
  emailPlaceholder: string;
  topic: string;
  topics: Record<(typeof TOPICS)[number], string>;
  message: string;
  messagePlaceholder: string;
  count: string;
  required: string;
  invalidEmail: string;
  submit: string;
  submitting: string;
  privacy: string;
  success: { title: string; body: string };
  successPrefix: string;
  error: string;
  errorPrefix: string;
  honeypot: string;
};

const initialState: ContactState = { status: "idle" };

/** Write to FOR from the page: no copying an address into a mail app. */
export function ContactForm({ locale, copy }: { locale: Locale; copy: ContactCopy }) {
  const [state, formAction, isPending] = useActionState(sendContactMessage, initialState);
  const [problems, setProblems] = useState<ContactField[]>([]);
  const [length, setLength] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  const all = new Set([...problems, ...(state.status === "invalid" ? (state.problems ?? []) : [])]);
  const clear = (field: ContactField) => setProblems((list) => list.filter((f) => f !== field));

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget);
    const found: ContactField[] = [];
    if (!String(data.get("name") ?? "").trim()) found.push("name");
    if (!isValidEmail(normalizeEmail(String(data.get("email") ?? "")))) found.push("email");
    if (!data.get("topic")) found.push("topic");
    if (!String(data.get("message") ?? "").trim()) found.push("message");
    setProblems(found);
    if (!found.length) return;
    event.preventDefault();
    formRef.current?.querySelector<HTMLElement>(`[name="${found[0]}"]`)?.focus();
  }

  if (state.status === "success") {
    return (
      <div role="status" className={styles.done}>
        <span className={styles.bar} aria-hidden="true" />
        <h3 className={styles.doneTitle}>
          <span className="visually-hidden">{copy.successPrefix} </span>
          {copy.success.title}
        </h3>
        <p className={styles.doneBody}>{copy.success.body}</p>
      </div>
    );
  }

  const error = (field: ContactField, text = copy.required) => (all.has(field) ? text : undefined);

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} noValidate className={styles.form}>
      <input type="hidden" name="locale" value={locale} />
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="contact-company">{copy.honeypot}</label>
        <input
          id="contact-company"
          type="text"
          name={HONEYPOT_FIELD}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className={styles.pair}>
        <Field
          id="contact-name"
          name="name"
          autoComplete="name"
          required
          maxLength={NAME_MAX_LENGTH}
          label={copy.name}
          error={error("name")}
          onChange={() => clear("name")}
        />
        <Field
          id="contact-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          dir="ltr"
          required
          maxLength={EMAIL_MAX_LENGTH}
          label={copy.email}
          placeholder={copy.emailPlaceholder}
          error={error("email", copy.invalidEmail)}
          onChange={() => clear("email")}
        />
      </div>

      <ChoiceGroup
        name="topic"
        legend={copy.topic}
        options={TOPICS.map((value) => ({ value, label: copy.topics[value] }))}
        error={error("topic")}
        onChange={() => clear("topic")}
      />

      <TextArea
        id="contact-message"
        name="message"
        rows={6}
        required
        maxLength={MESSAGE_MAX_LENGTH}
        label={copy.message}
        placeholder={copy.messagePlaceholder}
        meta={copy.count
          .replace("{n}", String(length))
          .replace("{max}", String(MESSAGE_MAX_LENGTH))}
        error={error("message")}
        onChange={(e) => {
          setLength(e.currentTarget.value.length);
          clear("message");
        }}
      />

      <div className={styles.actions}>
        <Button type="submit" disabled={isPending}>
          {isPending ? copy.submitting : copy.submit}
        </Button>
        <p className={styles.privacy}>{copy.privacy}</p>
      </div>

      <div role="status" aria-live="polite" className={styles.status}>
        {state.status === "error" ? (
          <p className={styles.error}>
            <span className="visually-hidden">{copy.errorPrefix} </span>
            {copy.error}
          </p>
        ) : null}
      </div>
    </form>
  );
}
