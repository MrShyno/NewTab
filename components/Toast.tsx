"use client";

export function Toast({
  message,
  type,
}: {
  message: string;
  type: "info" | "ok" | "err";
}) {
  if (!message) return null;
  return (
    <div className="toast show" data-type={type} role="status">
      {message}
    </div>
  );
}
