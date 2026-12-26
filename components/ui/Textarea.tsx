import type { TextareaHTMLAttributes } from "react";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  mono?: boolean;
};

export function Textarea({ mono = false, className = "", ...props }: Props) {
  const classes = ["tool-textarea", mono ? "mono" : "", className]
    .filter(Boolean)
    .join(" ");
  return <textarea className={classes} {...props} />;
}
