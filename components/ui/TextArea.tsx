import type { Ref, TextareaHTMLAttributes } from "react";
import styles from "./Field.module.css";

type TextAreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & {
  id: string;
  label: string;
  ref?: Ref<HTMLTextAreaElement>;
  hint?: string;
  error?: string;
  /** Shown under the box, e.g. a character count. */
  meta?: string;
};

/** A multi-line field, styled like Field. */
export function TextArea({ id, label, hint, error, meta, ref, ...input }: TextAreaProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      <textarea
        {...input}
        ref={ref}
        id={id}
        className={`${styles.input} ${styles.textarea}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      />
      {meta ? (
        <p className={styles.meta} aria-hidden="true">
          {meta}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
