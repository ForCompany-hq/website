import styles from "./Track.module.css";

export type TrackStep = { key: string; name: string; body: string };

/**
 * A real sequence drawn as the open line, one station per step. The line draws
 * itself across as it scrolls into view. One step can be marked "now" in gold.
 */
export function Track({
  steps,
  now,
  nowLabel,
}: {
  steps: TrackStep[];
  now?: string;
  nowLabel?: string;
}) {
  return (
    <ol className={styles.track} style={{ "--steps": steps.length } as React.CSSProperties}>
      {steps.map((step) => (
        <li key={step.key} className={styles.step} data-now={step.key === now || undefined}>
          <span className={styles.station} aria-hidden="true" />
          <h3 className={styles.name}>{step.name}</h3>
          <p className={styles.body}>{step.body}</p>
          {step.key === now && nowLabel ? <p className={styles.now}>{nowLabel}</p> : null}
        </li>
      ))}
    </ol>
  );
}
