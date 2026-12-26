import {
  SETTINGS_SCHEMA_VERSION,
  type PresetId,
  type Settings,
} from "@/lib/settings/types";

export const PRESETS: Record<
  PresetId,
  { bg: string; accent: string; gradient: string }
> = {
  midnight: {
    bg: "#0a0a0c",
    accent: "#8b9cff",
    gradient: "radial-gradient(ellipse at 30% 20%, #1a1a28 0%, #0a0a0c 55%)",
  },
  ocean: {
    bg: "#061018",
    accent: "#4ecdc4",
    gradient: "radial-gradient(ellipse at 70% 30%, #0b2a3d 0%, #061018 55%)",
  },
  violet: {
    bg: "#0d0a14",
    accent: "#c084fc",
    gradient: "radial-gradient(ellipse at 40% 40%, #2a1848 0%, #0d0a14 55%)",
  },
  ember: {
    bg: "#120a08",
    accent: "#fb923c",
    gradient: "radial-gradient(ellipse at 60% 20%, #3d1810 0%, #120a08 55%)",
  },
  forest: {
    bg: "#08120c",
    accent: "#4ade80",
    gradient: "radial-gradient(ellipse at 30% 50%, #12301c 0%, #08120c 55%)",
  },
  rose: {
    bg: "#120810",
    accent: "#f472b6",
    gradient: "radial-gradient(ellipse at 50% 30%, #3a1528 0%, #120810 55%)",
  },
  slate: {
    bg: "#0c1016",
    accent: "#94a3b8",
    gradient: "radial-gradient(ellipse at 40% 20%, #1e2a3a 0%, #0c1016 55%)",
  },
  carbon: {
    bg: "#111111",
    accent: "#e5e5e5",
    gradient: "radial-gradient(ellipse at 50% 40%, #2a2a2a 0%, #111111 55%)",
  },
};

export const DEFAULT_SETTINGS: Settings = {
  schemaVersion: SETTINGS_SCHEMA_VERSION,
  preset: "midnight",
  customBg: "#0a0a0c",
  useCustomBg: false,
  accent: "#8b9cff",
  boxColor: "#ffffff",
  boxOpacity: 5,
  bgImage: "",
  showCanvas: true,
  showOrbs: true,
  showDecor: true,
  canvasOpacity: 85,
  overlayDim: 45,
  name: "",
  tagline: "",
  city: "",
  greetingStyle: "auto",
  searchEngine: "google",
};
