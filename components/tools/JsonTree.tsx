"use client";

import { useState } from "react";

function preview(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return `array[${value.length}]`;
  if (typeof value === "object") return `object{${Object.keys(value).length}}`;
  if (typeof value === "string") return JSON.stringify(value);
  return String(value);
}

export function JsonTree({
  value,
  name,
}: {
  value: unknown;
  name?: string;
}) {
  const expandable = Boolean(value && typeof value === "object");
  const [open, setOpen] = useState(true);

  if (!expandable) {
    return (
      <div className="json-node">
        {name ? <span className="json-key">{name}: </span> : null}
        <span className={`json-value json-${value === null ? "null" : typeof value}`}>
          {preview(value)}
        </span>
      </div>
    );
  }

  const entries = Array.isArray(value)
    ? value.map((item, index) => [String(index), item] as const)
    : Object.entries(value as Record<string, unknown>);

  return (
    <div className="json-node">
      <button type="button" className="json-toggle" onClick={() => setOpen((v) => !v)}>
        {open ? "▾" : "▸"} {name ? `${name}: ` : ""}
        {preview(value)}
      </button>
      {open
        ? entries.map(([key, child]) => (
            <div className="json-children" key={key}>
              <JsonTree name={key} value={child} />
            </div>
          ))
        : null}
    </div>
  );
}
