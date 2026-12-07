import styles from "./TextBlocks.module.css";

export type TextBlock = { key: string; title: string; body: string };

/** Short titled paragraphs side by side: About, FOR Tech status. */
export function TextBlocks({ id, blocks }: { id: string; blocks: TextBlock[] }) {
  return (
    <section id={id} className="section">
      <div className={`container ${styles.grid}`}>
        {blocks.map((block) => (
          <div key={block.key} className={`reveal scroll-rise ${styles.block}`}>
            <h2 className="section-title">{block.title}</h2>
            <p className={styles.body}>{block.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
