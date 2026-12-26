import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";

type ButtonVariant =
  | "primary"
  | "ghost"
  | "tool"
  | "toolPrimary"
  | "toolGhost"
  | "icon"
  | "add"
  | "widget"
  | "chip";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  active?: boolean;
  children: ReactNode;
};

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  ghost: "btn-ghost",
  tool: "tool-btn",
  toolPrimary: "tool-btn primary",
  toolGhost: "tool-btn ghost",
  icon: "icon-btn",
  add: "add-btn",
  widget: "widget-btn",
  chip: "chip",
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  {
    variant = "primary",
    active = false,
    className = "",
    type = "button",
    children,
    ...props
  },
  ref,
) {
  const classes = [
    VARIANT_CLASS[variant],
    variant === "chip" && active ? "active" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button ref={ref} type={type} className={classes} {...props}>
      {children}
    </button>
  );
});

export function IconButton({
  label,
  children = "✕",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <Button variant="icon" aria-label={label} {...props}>
      {children}
    </Button>
  );
}
