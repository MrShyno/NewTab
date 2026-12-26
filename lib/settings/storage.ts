import { DEFAULT_SETTINGS } from "@/lib/settings/defaults";
import { migrateSettings } from "@/lib/settings/schema";
import type { Settings } from "@/lib/settings/types";
import { STORAGE_KEYS } from "@/lib/storage/keys";
import { storageGet, storageSet } from "@/lib/storage";

export async function loadSettings(): Promise<Settings> {
  const stored = await storageGet<unknown>(STORAGE_KEYS.settings);
  if (stored != null) return migrateSettings(stored);

  if (typeof localStorage !== "undefined") {
    const legacy = localStorage.getItem(STORAGE_KEYS.settings);
    if (legacy) {
      try {
        const migrated = migrateSettings(JSON.parse(legacy));
        await storageSet(STORAGE_KEYS.settings, migrated);
        return migrated;
      } catch {
        return { ...DEFAULT_SETTINGS };
      }
    }
  }

  return { ...DEFAULT_SETTINGS };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await storageSet(STORAGE_KEYS.settings, migrateSettings(settings));
}
