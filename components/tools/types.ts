import type { ReactNode } from "react";

export type ToolId = "json" | "translate" | "spotify";

export type ToolToast = (msg: string, type?: "ok" | "err") => void;

export type ToolProps = {
  onToast: ToolToast;
};

export type ToolModule = {
  id: ToolId;
  title: string;
  label: string;
  icon: ReactNode;
  Component: (props: ToolProps) => ReactNode;
};
