"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { LanguageSwitch } from "./LanguageSwitch";
import { Link } from "@/lib/i18n/navigation";
import type { Locale } from "@/lib/i18n/routing";
import { PAGES } from "@/lib/pages";
import { joinWaitlist } from "@/lib/waitlist/actions";
import {
  EMAIL_MAX_LENGTH,
  HONEYPOT_FIELD,
  isValidEmail,
  normalizeEmail,
  OTHER,
  OTHER_MAX_LENGTH,
  PROBLEM_MAX_LENGTH,
  QUESTION_KEYS,
  type Question,
  type WaitlistState,
} from "@/lib/waitlist/validate";
import done from "./Form.module.css";
import styles from "./JoinFlow.module.css";

const STEPS = [...QUESTION_KEYS, "problem", "email"] as const;
type Step = (typeof STEPS)[number];

export type JoinCopy = {
  side: { title: string; body: string; course: string; exit: string; home: string };
  lang: { locale: Locale; text: string; label: string };
  steps: Record<Step, string>;
  questions: Record<
    Question,
    { legend: string; options: { value: string; label: string }[]; otherPlaceholder: string }
  >;
  required: string;
  otherRequired: string;
  problem: { legend: string; hint: string; label: string; placeholder: string; count: string };
  email: { legend: string; label: string; placeholder: string; invalid: string };
  nav: { next: string; back: string; skip: string; progress: string; keys: string };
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
const noop = () => () => {};
const isQuestion = (step: Step): step is Question => (QUESTION_KEYS as string[]).includes(step);

/**
 * The Academy signup, one question per screen: pick an answer and the next
 * question slides in; "Other" opens a line for your own words. Keyboard: the
 * number keys pick, Enter moves on. Before the script loads (or without it)
 * every question shows on one page and the form still submits.
 */
export function JoinFlow({ locale, copy }: { locale: Locale; copy: JoinCopy }) {
  const [state, formAction, isPending] = useActionState(joinWaitlist, initialState);
  const ready = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [answers, setAnswers] = useState<Partial<Record<Question, string>>>({});
  const [others, setOthers] = useState<Partial<Record<Question, string>>>({});
  const [problem, setProblem] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const moved = useRef(false);

  // The server can still refuse (it checks everything again): go back to the gap.
  const [seen, setSeen] = useState(state);
  if (seen !== state) {
    setSeen(state);
    if (state.status === "invalid") {
      const gap = state.missing?.[0];
      setStep(gap ? STEPS.indexOf(gap) : STEPS.indexOf("email"));
      setError(gap ? copy.required : copy.email.invalid);
    }
  }

  // After a move, focus lands on the new question (not on first load).
  useEffect(() => {
    if (!moved.current) return;
    const target = formRef.current?.querySelector<HTMLElement>(
      `[data-step="${STEPS[step]}"] [data-focus]`,
    );
    target?.focus({ preventScroll: true });
    // On a phone the new question may start above the screen: bring it back under the header.
    const form = formRef.current;
    const header = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    const top = form?.getBoundingClientRect().top ?? 0;
    if (top < header) window.scrollBy({ top: top - header, behavior: "instant" });
  }, [step]);

  const current = STEPS[step] ?? "email";

  function problemWith(at: Step): string | null {
    if (isQuestion(at)) {
      const answer = answers[at];
      if (!answer) return copy.required;
      if (answer === OTHER && !others[at]?.trim()) return copy.otherRequired;
    }
    if (at === "email" && !isValidEmail(normalizeEmail(email))) return copy.email.invalid;
    return null;
  }

  function go(to: number) {
    moved.current = true;
    setDir(to > step ? 1 : -1);
    setStep(Math.max(0, Math.min(STEPS.length - 1, to)));
    setError(null);
  }

  function next() {
    const issue = problemWith(current);
    if (issue) return setError(issue);
    go(step + 1);
  }

  function pick(question: Question, value: string, index: number) {
    setAnswers((a) => ({ ...a, [question]: value }));
    setError(null);
    if (value === OTHER) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector<HTMLInputElement>(`#join-${question}-other`)?.focus(),
      );
      return;
    }
    // A beat to see the choice land, then on to the next question.
    window.setTimeout(() => {
      moved.current = true;
      setDir(1);
      setStep(index + 1);
    }, 220);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (!ready) return;
    if (current !== "email") {
      event.preventDefault();
      return next();
    }
    const gap = STEPS.find((s) => problemWith(s));
    if (!gap) return;
    event.preventDefault();
    go(STEPS.indexOf(gap));
    setError(problemWith(gap));
  }

  // Keys work wherever the page has focus, except in other controls (links, the header).
  function onKey(event: globalThis.KeyboardEvent) {
    const target = event.target as HTMLElement;
    const inForm = formRef.current?.contains(target) ?? false;
    if (!inForm && target.closest("a, button, input, textarea, select, [contenteditable]")) return;
    if (event.metaKey || event.ctrlKey || event.altKey) {
      if (event.key === "Enter" && target.tagName === "TEXTAREA") {
        event.preventDefault();
        next();
      }
      return;
    }
    const typing = target.matches("input[type=text], input[type=email], textarea");
    if (event.key === "Enter") {
      if (target.tagName === "TEXTAREA" || target.tagName === "BUTTON") return;
      if (current === "email") return; // the form submits itself
      event.preventDefault();
      next();
      return;
    }
    // 1-9 pick an answer, when not typing.
    if (!typing && isQuestion(current) && /^[1-9]$/.test(event.key)) {
      const input = formRef.current?.querySelectorAll<HTMLInputElement>(`input[name="${current}"]`)[
        Number(event.key) - 1
      ];
      input?.click();
    }
  }

  const keyHandler = useRef(onKey);
  useEffect(() => {
    keyHandler.current = onKey;
  });
  useEffect(() => {
    const listener = (event: globalThis.KeyboardEvent) => keyHandler.current(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  if (state.status === "success") {
    return (
      <div className={styles.shell} data-accent="academy">
        <Side copy={copy} step={STEPS.length} />
        <div className={styles.main}>
          <div role="status" className={`${done.done}`}>
            <span className={done.bar} aria-hidden="true" />
            <h2 className={done.doneTitle}>
              <span className="visually-hidden">{copy.successPrefix} </span>
              {copy.success.title}
            </h2>
            <p className={done.doneBody}>{copy.success.body}</p>
            <Link href={PAGES.course} className="bar-link">
              {copy.success.link}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const progress = copy.nav.progress
    .replace("{n}", String(step + 1))
    .replace("{total}", String(STEPS.length));

  return (
    <div className={styles.shell} data-accent="academy">
      <Side copy={copy} step={step} />
      <form
        ref={formRef}
        action={formAction}
        onSubmit={onSubmit}
        noValidate
        className={styles.main}
        data-ready={ready || undefined}
        data-dir={dir}
      >
        <input type="hidden" name="locale" value={locale} />
        <div className={done.honeypot} aria-hidden="true">
          <label htmlFor="join-company">{copy.honeypot}</label>
          <input
            id="join-company"
            type="text"
            name={HONEYPOT_FIELD}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className={styles.progress} aria-hidden={!ready || undefined}>
          <span className={styles.count} aria-live="polite">
            {progress}
          </span>
          <span className={styles.track}>
            <span
              className={styles.fill}
              style={{ transform: `scaleX(${(step + 1) / STEPS.length})` }}
            />
          </span>
        </div>

        {QUESTION_KEYS.map((question, index) => {
          const q = copy.questions[question];
          return (
            <fieldset
              key={question}
              data-step={question}
              data-current={index === step || undefined}
              className={`${styles.step}`}
            >
              <legend className={styles.question} tabIndex={-1} data-focus>
                <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
                {q.legend}
              </legend>
              <div className={styles.options}>
                {q.options.map((option, n) => (
                  <label key={option.value} className={styles.option}>
                    <input
                      type="radio"
                      name={question}
                      value={option.value}
                      checked={answers[question] === option.value}
                      onChange={() => pick(question, option.value, index)}
                    />
                    <span className={styles.key} aria-hidden="true">
                      {n + 1}
                    </span>
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
              {answers[question] === OTHER || !ready ? (
                <input
                  id={`join-${question}-other`}
                  name={`${question}_other`}
                  type="text"
                  maxLength={OTHER_MAX_LENGTH}
                  className={styles.other}
                  placeholder={q.otherPlaceholder}
                  aria-label={q.otherPlaceholder}
                  value={others[question] ?? ""}
                  onChange={(e) => {
                    const value = e.currentTarget.value;
                    setOthers((o) => ({ ...o, [question]: value }));
                    setError(null);
                  }}
                />
              ) : null}
            </fieldset>
          );
        })}

        <fieldset
          data-step="problem"
          data-current={current === "problem" || undefined}
          className={`${styles.step}`}
        >
          <legend className={styles.question} tabIndex={-1}>
            <span className={styles.number}>04</span>
            {copy.problem.legend}
          </legend>
          <p className={styles.hint}>{copy.problem.hint}</p>
          <label htmlFor="join-problem" className="visually-hidden">
            {copy.problem.label}
          </label>
          <textarea
            id="join-problem"
            name="problem"
            rows={4}
            maxLength={PROBLEM_MAX_LENGTH}
            className={styles.text}
            placeholder={copy.problem.placeholder}
            value={problem}
            data-focus
            onChange={(e) => setProblem(e.currentTarget.value)}
          />
          <p className={styles.meta} aria-hidden="true">
            {copy.problem.count
              .replace("{n}", String(problem.length))
              .replace("{max}", String(PROBLEM_MAX_LENGTH))}
          </p>
        </fieldset>

        <fieldset
          data-step="email"
          data-current={current === "email" || undefined}
          className={`${styles.step}`}
        >
          <legend className={styles.question} tabIndex={-1}>
            <span className={styles.number}>05</span>
            {copy.email.legend}
          </legend>
          <label htmlFor="join-email" className="visually-hidden">
            {copy.email.label}
          </label>
          <input
            id="join-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            dir="ltr"
            required
            maxLength={EMAIL_MAX_LENGTH}
            className={styles.line}
            placeholder={copy.email.placeholder}
            value={email}
            data-focus
            onChange={(e) => {
              setEmail(e.currentTarget.value);
              setError(null);
            }}
          />
          <p className={styles.hint}>{copy.privacy}</p>
        </fieldset>

        <div className={styles.foot}>
          <p role="alert" className={styles.error}>
            {error ?? (state.status === "error" ? copy.error : "")}
          </p>
          <div className={styles.nav}>
            {current === "email" || !ready ? (
              <Button type="submit" disabled={isPending}>
                {isPending ? copy.submitting : copy.submit}
              </Button>
            ) : (
              <Button type="button" onClick={next}>
                {current === "problem" && !problem.trim() ? copy.nav.skip : copy.nav.next}
              </Button>
            )}
            {ready && step > 0 ? (
              <button type="button" className={styles.back} onClick={() => go(step - 1)}>
                {copy.nav.back}
              </button>
            ) : null}
            {ready ? <span className={styles.keys}>{copy.nav.keys}</span> : null}
          </div>
        </div>
      </form>
    </div>
  );
}

/** The side panel: the logo, the course, and the five steps as a short track. */
function Side({ copy, step }: { copy: JoinCopy; step: number }) {
  return (
    <aside className={`blueprint ${styles.side}`} data-surface="dark" data-accent="academy">
      {/* The site header steps aside on this page: the way out and the language live here. */}
      <div className={styles.top}>
        <Link href={PAGES.home} aria-label={copy.side.home} className={styles.home}>
          <Logo unit="academy" ink="bone" height={34} alt="" className={styles.logo} />
        </Link>
        <div className={styles.tools}>
          <LanguageSwitch
            locale={copy.lang.locale}
            text={copy.lang.text}
            label={copy.lang.label}
            className={styles.lang}
          />
          <Link href={PAGES.course} className={styles.exit}>
            {copy.side.exit}
          </Link>
        </div>
      </div>
      <div className={styles.sideText}>
        <p className={styles.course}>{copy.side.course}</p>
        <h1 className={styles.title}>{copy.side.title}</h1>
        <p className={styles.body}>{copy.side.body}</p>
      </div>
      <ol className={styles.steps}>
        {STEPS.map((s, i) => (
          <li key={s} data-state={i < step ? "done" : i === step ? "now" : undefined}>
            <span className={styles.stepBar} aria-hidden="true" />
            <span className={styles.stepNumber}>{String(i + 1).padStart(2, "0")}</span>
            {copy.steps[s]}
          </li>
        ))}
      </ol>
    </aside>
  );
}
