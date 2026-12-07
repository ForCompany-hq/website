import styles from "./ChoiceGroup.module.css";

type Option = { value: string; label: string };

type ChoiceGroupProps = {
  name: string;
  legend: string;
  options: Option[];
  /** Error text, shown under the options and linked to the group. */
  error?: string;
  onChange?: () => void;
};

/** One question, answered with one tap: radio buttons drawn as chips. */
export function ChoiceGroup({ name, legend, options, error, onChange }: ChoiceGroupProps) {
  const errorId = error ? `${name}-error` : undefined;
  return (
    <fieldset
      className={styles.group}
      aria-describedby={errorId}
      aria-invalid={error ? true : undefined}
    >
      <legend className={styles.legend}>{legend}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input type="radio" name={name} value={option.value} required onChange={onChange} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {error ? (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
