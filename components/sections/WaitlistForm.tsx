"use client";

import { useActionState, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import type { Locale } from "@/lib/i18n/routing";
import { joinWaitlist } from "@/lib/waitlist/actions";
import {
  EMAIL_MAX_LENGTH,
  HONEYPOT_FIELD,
  isValidEmail,
  normalizeEmail,
  type WaitlistState,
} from "@/lib/waitlist/validate";
import styles from "./WaitlistForm.module.css";

type Copy = {
  label: string;
  placeholder: string;
  submit: string;
  submitting: string;
  success: string;
  successPrefix: string;
  invalid: string;
  error: string;
  errorPrefix: string;
  privacy: string;
  honeypot: string;
};

const initialState: WaitlistState = { status: "idle" };

function CheckIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d="M4 12.5l5 5L20 6.5" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d="M12 3l10 18H2L12 3z" />
      <path d="M12 10v5M12 17.5v.5" />
    </svg>
  );
}

export function WaitlistForm({ locale, copy }: { locale: Locale; copy: Copy }) {
  const [state, formAction, isPending] = useActionState(joinWaitlist, initialState);
  const [clientInvalid, setClientInvalid] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const showInvalid = clientInvalid || state.status === "invalid";
  const done = state.status === "success";

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const value = normalizeEmail(inputRef.current?.value ?? "");
    if (!isValidEmail(value)) {
      event.preventDefault();
      setClientInvalid(true);
      inputRef.current?.focus();
      return;
    }
    setClientInvalid(false);
  }

  return (
    <div className={styles.form}>
      {done ? null : (
        <form action={formAction} onSubmit={onSubmit} noValidate className={styles.form}>
          <input type="hidden" name="locale" value={locale} />
          <div className={styles.honeypot} aria-hidden="true">
            <label htmlFor="waitlist-company">{copy.honeypot}</label>
            <input
              id="waitlist-company"
              type="text"
              name={HONEYPOT_FIELD}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
          <div className={styles.row}>
            <Field
              ref={inputRef}
              id="waitlist-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              dir="ltr"
              required
              maxLength={EMAIL_MAX_LENGTH}
              label={copy.label}
              placeholder={copy.placeholder}
              hint={copy.privacy}
              error={showInvalid ? copy.invalid : undefined}
              onChange={() => clientInvalid && setClientInvalid(false)}
            />
            <Button type="submit" className={styles.submit} disabled={isPending}>
              {isPending ? copy.submitting : copy.submit}
            </Button>
          </div>
        </form>
      )}

      <div role="status" aria-live="polite" className={styles.status}>
        {done ? (
          <p className={`${styles.message} ${styles.success}`}>
            <CheckIcon />
            <span>
              <span className="visually-hidden">{copy.successPrefix} </span>
              {copy.success}
            </span>
          </p>
        ) : null}
        {state.status === "error" ? (
          <p className={`${styles.message} ${styles.error}`}>
            <AlertIcon />
            <span>
              <span className="visually-hidden">{copy.errorPrefix} </span>
              {copy.error}
            </span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
