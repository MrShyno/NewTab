import type { InputHTMLAttributes } from "react";

type InputVariant = "settings" | "tool" | "plain" | "search";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  variant?: InputVariant;
  mono?: boolean;
};

export function Input({
  variant = "settings",
  mono = false,
  className = "",
  ...props
}: Props) {
  const classes = [
    variant === "settings" ? "settings-input" : "",
    variant === "tool" ? "tool-input" : "",
    mono ? "mono" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <input className={classes || undefined} {...props} />;
}
