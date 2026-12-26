"use client";

import type { ReactNode } from "react";
import { IconButton } from "@/components/ui/Button";

type ModalSize = "sm" | "lg";

type Props = {
  open: boolean;
  size?: ModalSize;
  title: string;
  titleId: string;
  subtitle?: string;
  className?: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
};

export function Modal({
  open,
  size = "lg",
  title,
  titleId,
  subtitle,
  className = "",
  onClose,
  footer,
  children,
}: Props) {
  const overlayClass = size === "sm" ? "modal" : "big-modal";
  const contentClass =
    size === "sm"
      ? "modal-content glass"
      : `big-modal-content glass${className ? ` ${className}` : ""}`;

  return (
    <div
      className={`${overlayClass}${open ? " show" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={contentClass}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        {size === "sm" ? (
          <>
            <h3 id={titleId}>{title}</h3>
            {subtitle ? <p className="modal-sub">{subtitle}</p> : null}
            {children}
          </>
        ) : (
          <>
            <div className="big-modal-header">
              <span id={titleId}>{title}</span>
              <IconButton label="Close" onClick={onClose} />
            </div>
            {children}
            {footer}
          </>
        )}
      </div>
    </div>
  );
}
