"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";

type Props = {
  open: boolean;
  name: string;
  url: string;
  error: string;
  onName: (value: string) => void;
  onUrl: (value: string) => void;
  onSave: () => void;
  onClose: () => void;
};

export function ShortcutModal({
  open,
  name,
  url,
  error,
  onName,
  onUrl,
  onSave,
  onClose,
}: Props) {
  return (
    <Modal
      open={open}
      size="sm"
      title="Add Shortcut"
      titleId="shortcutTitle"
      subtitle="Save a quick link for later"
      onClose={onClose}
    >
      <Input
        variant="plain"
        type="text"
        placeholder="Name (Google)"
        value={name}
        onChange={(e) => onName(e.target.value)}
      />
      <Input
        variant="plain"
        type="url"
        placeholder="https://example.com"
        value={url}
        onChange={(e) => onUrl(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onSave();
          }
        }}
      />
      {error ? <div className="shortcut-error">{error}</div> : null}
      <div className="modal-actions">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" onClick={onSave}>
          Save
        </Button>
      </div>
    </Modal>
  );
}
