import { JsonIcon, SpotifyIcon, TranslateIcon } from "@/components/tools/icons";
import { JsonTool } from "@/components/tools/JsonTool";
import { SpotifyTool } from "@/components/tools/SpotifyTool";
import { TranslateTool } from "@/components/tools/TranslateTool";
import type { ToolId, ToolModule } from "@/components/tools/types";

export const TOOLS: ToolModule[] = [
  {
    id: "json",
    title: "JSON Studio",
    label: "JSON",
    icon: <JsonIcon />,
    Component: JsonTool,
  },
  {
    id: "translate",
    title: "Translator",
    label: "Translate",
    icon: <TranslateIcon />,
    Component: TranslateTool,
  },
  {
    id: "spotify",
    title: "Spotify",
    label: "Spotify",
    icon: <SpotifyIcon />,
    Component: SpotifyTool,
  },
];

export function getTool(id: string): ToolModule | undefined {
  return TOOLS.find((tool) => tool.id === id);
}

export type { ToolId };
