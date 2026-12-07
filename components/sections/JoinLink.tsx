import { buttonClassName, type ButtonVariant } from "@/components/ui/Button";
import { Link } from "@/lib/i18n/navigation";
import { PAGES } from "@/lib/pages";

/** "Reserve your seat": every place that used to hold the email form now leads to the signup page. */
export function JoinLink({
  label,
  variant = "primary",
  size,
}: {
  label: string;
  variant?: ButtonVariant;
  size?: "md" | "sm";
}) {
  return (
    <Link href={PAGES.join} className={buttonClassName(variant, size)}>
      {label}
    </Link>
  );
}
