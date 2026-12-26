import type { ReactNode } from "react";

type Props = {
  label: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  children: ReactNode;
};

export function Field({ label, htmlFor, hint, children }: Props) {
  return (
    <div className="settings-section">
      {htmlFor ? (
        <label className="settings-label" htmlFor={htmlFor}>
          {label}
        </label>
      ) : (
        <span className="settings-label">{label}</span>
      )}
      {children}
      {hint ? <div className="settings-hint">{hint}</div> : null}
    </div>
  );
}
