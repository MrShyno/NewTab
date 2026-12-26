import { STORAGE_KEYS } from "@/lib/storage/keys";
import { storageGet, storageSet } from "@/lib/storage";
import { sanitizeHttpUrl } from "@/lib/shortcuts/url";
import type { Shortcut } from "@/lib/settings/types";

function createId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `sc_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export function migrateShortcuts(raw: unknown): Shortcut[] {
  if (!Array.isArray(raw)) return [];
  const next: Shortcut[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const name = typeof rec.name === "string" ? rec.name.trim() : "";
    const url = typeof rec.url === "string" ? sanitizeHttpUrl(rec.url) : null;
    if (!name || !url) continue;
    next.push({
      id: typeof rec.id === "string" && rec.id ? rec.id : createId(),
      name: name.slice(0, 40),
      url,
    });
  }
  return next;
}

export async function loadShortcuts(): Promise<Shortcut[]> {
  const stored = await storageGet<unknown>(STORAGE_KEYS.shortcuts);
  if (stored != null) return migrateShortcuts(stored);

  if (typeof localStorage !== "undefined") {
    const legacy = localStorage.getItem("shortcuts");
    if (legacy) {
      try {
        const migrated = migrateShortcuts(JSON.parse(legacy));
        await storageSet(STORAGE_KEYS.shortcuts, migrated);
        return migrated;
      } catch {
        return [];
      }
    }
  }
  return [];
}

export async function saveShortcuts(shortcuts: Shortcut[]): Promise<void> {
  await storageSet(STORAGE_KEYS.shortcuts, shortcuts);
}

export function createShortcut(name: string, url: string): Shortcut | null {
  const cleanName = name.trim();
  const cleanUrl = sanitizeHttpUrl(url);
  if (!cleanName || !cleanUrl) return null;
  return { id: createId(), name: cleanName.slice(0, 40), url: cleanUrl };
}
