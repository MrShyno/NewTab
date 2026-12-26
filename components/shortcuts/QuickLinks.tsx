import type { RefObject } from "react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import type { Shortcut } from "@/lib/settings/types";

type Props = {
  shortcuts: Shortcut[];
  addButtonRef: RefObject<HTMLButtonElement | null>;
  onAdd: () => void;
  onRemove: (id: string) => void;
};

export function QuickLinks({
  shortcuts,
  addButtonRef,
  onAdd,
  onRemove,
}: Props) {
  return (
    <Panel
      side="l"
      animate="1"
      title="Quick Links"
      icon={
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      }
    >
      <div className="shortcuts">
        {shortcuts.length === 0 ? (
          <div className="shortcuts-empty">No shortcuts yet. Add one to get started.</div>
        ) : (
          shortcuts.map((item, index) => (
            <div className="shortcut-row" key={item.id}>
              <a
                href={item.url}
                className="shortcut"
                style={{ animationDelay: `${0.45 + index * 0.06}s` }}
              >
                {item.name}
              </a>
              <button
                type="button"
                className="shortcut-remove"
                aria-label={`Remove ${item.name}`}
                onClick={() => {
                  if (!window.confirm(`Remove shortcut “${item.name}”?`)) return;
                  onRemove(item.id);
                }}
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>
      <Button variant="add" ref={addButtonRef} onClick={onAdd}>
        <span className="add-icon">+</span>
        <span>Add Shortcut</span>
      </Button>
    </Panel>
  );
}
