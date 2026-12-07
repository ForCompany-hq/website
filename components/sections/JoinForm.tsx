"use client";

import { useActionState, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ChoiceGroup } from "@/components/ui/ChoiceGroup";
import { Field } from "@/components/ui/Field";
import { TextArea } from "@/components/ui/TextArea";
import { Link } from "@/lib/i18n/navigation";
import type { Locale } from "@/lib/i18n/routing";
import { PAGES } from "@/lib/pages";
import { joinWaitlist } from "@/lib/waitlist/actions";
import {
  EMAIL_MAX_LENGTH,
  HONEYPOT_FIELD,
  isValidEmail,
  normalizeEmail,
  PROBLEM_MAX_LENGTH,
  QUESTION_KEYS,
  type Question,
  type WaitlistState,
} from "@/lib/waitlist/validate";
import styles from "./JoinForm.module.css";

export type JoinCopy = {
  email: { label: string; placeholder: string; invalid: string };
  questions: Record<Question, { legend: string; options: { value: string; label: string }[] }>;
  required: string;
  problem: { label: string; hint: string; placeholder: string; count: string };
  submit: string;
  submitting: string;
  privacy: string;
  success: { title: string; body: string; link: string };
  successPrefix: string;
  error: string;
  errorPrefix: string;
  honeypot: string;
};

const initialState: WaitlistState = { status: "idle" };

/** The Academy signup: email, three one-tap questions, an optional problem. */
export function JoinForm({ locale, copy }: { locale: Locale; copy: JoinCopy }) {
  const [state, formAction, isPending] = useActionState(joinWaitlist, initialState);
  const [badEmail, setBadEmail] = useState(false);
  const [missing, setMissing] = useState<Question[]>([]);
  const [problemLength, setProblemLength] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  // What the server reported wins once it answers; the client check runs first.
  const serverMissing = state.status === "invalid" ? (state.missing ?? []) : [];
  const unanswered = new Set([...missing, ...serverMissing]);
  const showBadEmail =
    badEmail || (state.status === "invalid" && !state.missing?.length && !missing.length);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget);
    const emailOk = isValidEmail(normalizeEmail(String(data.get("email") ?? "")));
    const gaps = QUESTION_KEYS.filter((q) => !data.get(q));
    setBadEmail(!emailOk);
    setMissing(gaps);
    if (emailOk && gaps.length === 0) return;
    event.preventDefault();
    const first = !emailOk
      ? formRef.current?.querySelector<HTMLElement>("#join-email")
      : formRef.current?.querySelector<HTMLElement>(`input[name="${gaps[0]}"]`);
    first?.focus();
  }

  function answered(question: Question) {
    setMissing((list) => list.filter((q) => q !== question));
  }

  if (state.status === "success") {
    return (
      <div role="status" className={styles.done}>
        <span className={styles.bar} aria-hidden="true" />
        <h2 className={styles.doneTitle}>
          <span className="visually-hidden">{copy.successPrefix} </span>
          {copy.success.title}
        </h2>
        <p className={styles.doneBody}>{copy.success.body}</p>
        <Link href={PAGES.course} className="bar-link">
          {copy.success.link}
        </Link>
      </div>
    );
  }

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} noValidate className={styles.form}>
      <input type="hidden" name="locale" value={locale} />
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="join-company">{copy.honeypot}</label>
        <input
          id="join-company"
          type="text"
          name={HONEYPOT_FIELD}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <Field
        id="join-email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        dir="ltr"
        required
        maxLength={EMAIL_MAX_LENGTH}
        label={copy.email.label}
        placeholder={copy.email.placeholder}
        error={showBadEmail ? copy.email.invalid : undefined}
        onChange={() => badEmail && setBadEmail(false)}
        className={styles.email}
      />

      {QUESTION_KEYS.map((question) => (
        <ChoiceGroup
          key={question}
          name={question}
          legend={copy.questions[question].legend}
          options={copy.questions[question].options}
          error={unanswered.has(question) ? copy.required : undefined}
          onChange={() => answered(question)}
        />
      ))}

      <TextArea
        id="join-problem"
        name="problem"
        rows={4}
        maxLength={PROBLEM_MAX_LENGTH}
        label={copy.problem.label}
        hint={copy.problem.hint}
        placeholder={copy.problem.placeholder}
        meta={copy.problem.count
          .replace("{n}", String(problemLength))
          .replace("{max}", String(PROBLEM_MAX_LENGTH))}
        onChange={(e) => setProblemLength(e.currentTarget.value.length)}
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
