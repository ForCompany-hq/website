import { getTranslations } from "next-intl/server";
import styles from "./SystemDiagram.module.css";

const LAYERS = ["trust", "integration", "workflow", "data"] as const;

/**
 * "AI is a component, not a product": the model as a small box at the centre of
 * the layers around it. Cobalt is the brand's technical-diagram line colour.
 * Built in HTML so labels follow the page's language and direction.
 */
export async function SystemDiagram() {
  const t = await getTranslations("tech.diagram");

  // Nest the layers from the outside in, with the model at the centre.
  const model = (
    <div className={styles.model}>
      <span>{t("model")}</span>
    </div>
  );
  const nested = [...LAYERS].reverse().reduce(
    (inner, layer, i) => (
      <div className={styles.layer} data-depth={LAYERS.length - 1 - i}>
        <span className={styles.label}>{t(layer)}</span>
        {inner}
      </div>
    ),
    model,
  );

  return (
    <section
      id="system"
      className={`section blueprint ${styles.section}`}
      data-surface="dark"
      aria-labelledby="system-title"
    >
      <div className={`container ${styles.grid}`}>
        <div className={styles.text}>
          <h2 id="system-title" className="section-title">
            {t("title")}
          </h2>
          <p className="section-intro">{t("body")}</p>
        </div>
        <figure className={`reveal ${styles.figure}`} aria-hidden="true">
          {nested}
        </figure>
      </div>
    </section>
  );
}
