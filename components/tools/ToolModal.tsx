"use client";

import { getTool, type ToolId } from "@/components/tools/registry";
import type { ToolToast } from "@/components/tools/types";
import { Modal } from "@/components/ui/Modal";

type Props = {
  toolId: ToolId | null;
  onToast: ToolToast;
  onClose: () => void;
};

export function ToolModal({ toolId, onToast, onClose }: Props) {
  const tool = toolId ? getTool(toolId) : undefined;
  const Tool = tool?.Component;

  return (
    <Modal
      open={Boolean(toolId)}
      size="lg"
      title={tool?.title || "Tool"}
      titleId="widgetTitle"
      onClose={onClose}
    >
      <div className="big-modal-body">
        {Tool ? <Tool onToast={onToast} /> : null}
      </div>
    </Modal>
  );
}
