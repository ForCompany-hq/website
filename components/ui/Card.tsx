import type { ElementType, ReactNode } from "react";
import styles from "./Card.module.css";

type Slot = { children: ReactNode; className?: string };

const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ");

export function Card({ children, className, as: Tag = "article" }: Slot & { as?: ElementType }) {
  return <Tag className={cx(styles.card, className)}>{children}</Tag>;
}

export function CardMeta({ children, className }: Slot) {
  return <div className={cx(styles.meta, className)}>{children}</div>;
}

export function CardTitle({ children, className, as: Tag = "h3" }: Slot & { as?: ElementType }) {
  return <Tag className={cx(styles.title, className)}>{children}</Tag>;
}

export function CardBody({ children, className }: Slot) {
  return <p className={cx(styles.body, className)}>{children}</p>;
}

export function CardFoot({ children, className }: Slot) {
  return <div className={cx(styles.foot, className)}>{children}</div>;
}
