import { getLocale, getTranslations } from "next-intl/server";
import { SpecMark } from "./SpecMark";

/** SpecMark with its labels from messages (hero.spec). */
export async function SpecDrawing({
  label,
  state,
  className,
}: {
  label: string;
  state?: "filled" | "empty";
  className?: string;
}) {
  const t = await getTranslations("hero.spec");
  const locale = await getLocale();
  return (
    <SpecMark
      label={label}
      lang={locale}
      state={state}
      className={className}
      labels={{
        cap: t("cap"),
        gap: t("gap"),
        slot: t("slot"),
        bar: t("bar"),
        baseline: t("baseline"),
      }}
    />
  );
}
