import type { SelectHTMLAttributes } from "react";

type SelectVariant = "settings" | "tool";

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  variant?: SelectVariant;
};

export function Select({
  variant = "settings",
  className = "",
  ...props
}: Props) {
  const classes = [
    variant === "settings" ? "settings-input" : "tool-select",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return <select className={classes} {...props} />;
}
