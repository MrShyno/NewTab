import { DEFAULT_SETTINGS, PRESETS } from "@/lib/settings/defaults";
import {
  SETTINGS_SCHEMA_VERSION,
  type GreetingStyle,
  type PresetId,
  type SearchEngineId,
  type Settings,
} from "@/lib/settings/types";

const GREETING_STYLES: GreetingStyle[] = ["auto", "hello", "welcome", "salam"];
const SEARCH_ENGINES: SearchEngineId[] = [
  "google",
  "duckduckgo",
  "bing",
  "youtube",
];

function isPresetId(value: unknown): value is PresetId {
  return typeof value === "string" && value in PRESETS;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback: number, min: number, max: number) {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function migrateSettings(raw: unknown): Settings {
  const input =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  const greetingStyle = GREETING_STYLES.includes(
    input.greetingStyle as GreetingStyle,
  )
    ? (input.greetingStyle as GreetingStyle)
    : DEFAULT_SETTINGS.greetingStyle;

  const searchEngine = SEARCH_ENGINES.includes(
    input.searchEngine as SearchEngineId,
  )
    ? (input.searchEngine as SearchEngineId)
    : DEFAULT_SETTINGS.searchEngine;

  return {
    schemaVersion: SETTINGS_SCHEMA_VERSION,
    preset: isPresetId(input.preset) ? input.preset : DEFAULT_SETTINGS.preset,
    customBg: asString(input.customBg, DEFAULT_SETTINGS.customBg),
    useCustomBg: asBoolean(input.useCustomBg, DEFAULT_SETTINGS.useCustomBg),
    accent: asString(input.accent, DEFAULT_SETTINGS.accent),
    boxColor: asString(input.boxColor, DEFAULT_SETTINGS.boxColor),
    boxOpacity: asNumber(input.boxOpacity, DEFAULT_SETTINGS.boxOpacity, 0, 60),
    bgImage: asString(input.bgImage, DEFAULT_SETTINGS.bgImage),
    showCanvas: asBoolean(input.showCanvas, DEFAULT_SETTINGS.showCanvas),
    showOrbs: asBoolean(input.showOrbs, DEFAULT_SETTINGS.showOrbs),
    showDecor: asBoolean(input.showDecor, DEFAULT_SETTINGS.showDecor),
    canvasOpacity: asNumber(
      input.canvasOpacity,
      DEFAULT_SETTINGS.canvasOpacity,
      10,
      100,
    ),
    overlayDim: asNumber(input.overlayDim, DEFAULT_SETTINGS.overlayDim, 0, 80),
    name: asString(input.name, DEFAULT_SETTINGS.name).slice(0, 40),
    tagline: asString(input.tagline, DEFAULT_SETTINGS.tagline).slice(0, 80),
    city: asString(input.city, DEFAULT_SETTINGS.city).slice(0, 40),
    greetingStyle,
    searchEngine,
  };
}

export function mergeSettings(
  base: Settings,
  patch: Partial<Settings>,
): Settings {
  return migrateSettings({ ...base, ...patch });
}
