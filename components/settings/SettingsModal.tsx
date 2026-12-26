"use client";

import { PaintPane } from "@/components/settings/PaintPane";
import { ProfilePane } from "@/components/settings/ProfilePane";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { Settings } from "@/lib/settings/types";

type Props = {
  open: boolean;
  draft: Settings;
  tab: "paint" | "profile";
  onTab: (tab: "paint" | "profile") => void;
  onChange: (patch: Partial<Settings>) => void;
  onSave: () => void;
  onReset: () => void;
  onClose: () => void;
};

export function SettingsModal({
  open,
  draft,
  tab,
  onTab,
  onChange,
  onSave,
  onReset,
  onClose,
}: Props) {
  return (
    <Modal
      open={open}
      size="lg"
      title="Settings"
      titleId="settingsTitle"
      className="settings-modal"
      onClose={onClose}
      footer={
        <div className="settings-footer">
          <Button variant="ghost" onClick={onReset}>
            Reset
          </Button>
          <Button variant="primary" onClick={onSave}>
            Save changes
          </Button>
        </div>
      }
    >
      <div className="settings-tabs" role="tablist">
        <button
          type="button"
          className={`settings-tab${tab === "paint" ? " active" : ""}`}
          role="tab"
          aria-selected={tab === "paint"}
          onClick={() => onTab("paint")}
        >
          Paint
        </button>
        <button
          type="button"
          className={`settings-tab${tab === "profile" ? " active" : ""}`}
          role="tab"
          aria-selected={tab === "profile"}
          onClick={() => onTab("profile")}
        >
          Profile
        </button>
      </div>

      <div className="settings-body">
        {tab === "paint" ? (
          <PaintPane draft={draft} onChange={onChange} />
        ) : (
          <ProfilePane draft={draft} onChange={onChange} />
        )}
      </div>
    </Modal>
  );
}
