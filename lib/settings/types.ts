export const SETTINGS_SCHEMA_VERSION = 1;

export type GreetingStyle = "auto" | "hello" | "welcome" | "salam";
export type SearchEngineId = "google" | "duckduckgo" | "bing" | "youtube";
export type PresetId =
  | "midnight"
  | "ocean"
  | "violet"
  | "ember"
  | "forest"
  | "rose"
  | "slate"
  | "carbon";

export type Settings = {
  schemaVersion: number;
  preset: PresetId;
  customBg: string;
  useCustomBg: boolean;
  accent: string;
  boxColor: string;
  boxOpacity: number;
  bgImage: string;
  showCanvas: boolean;
  showOrbs: boolean;
  showDecor: boolean;
  canvasOpacity: number;
  overlayDim: number;
  name: string;
  tagline: string;
  city: string;
  greetingStyle: GreetingStyle;
  searchEngine: SearchEngineId;
};

export type Shortcut = {
  id: string;
  name: string;
  url: string;
};
