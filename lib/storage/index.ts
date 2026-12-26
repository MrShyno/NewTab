import { isExtensionRuntime } from "@/lib/runtime";

type StorageMap = Record<string, unknown>;

function hasChromeStorage(): boolean {
  return (
    isExtensionRuntime() &&
    typeof chrome !== "undefined" &&
    Boolean(chrome.storage?.sync)
  );
}

export async function storageGet<T>(key: string): Promise<T | null> {
  if (hasChromeStorage()) {
    const result = await chrome.storage.sync.get(key);
    return (result[key] as T | undefined) ?? null;
  }
  if (typeof localStorage === "undefined") return null;
  const raw = localStorage.getItem(key);
  if (raw == null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function storageSet<T>(key: string, value: T): Promise<void> {
  if (hasChromeStorage()) {
    await chrome.storage.sync.set({ [key]: value });
    return;
  }
  localStorage.setItem(key, JSON.stringify(value));
}

export async function storageGetMany(keys: string[]): Promise<StorageMap> {
  if (hasChromeStorage()) {
    return chrome.storage.sync.get(keys);
  }
  const out: StorageMap = {};
  for (const key of keys) {
    out[key] = await storageGet(key);
  }
  return out;
}

export function storageSubscribe(
  keys: string[],
  listener: (changes: StorageMap) => void,
): () => void {
  if (hasChromeStorage()) {
    const handler = (
      changes: Record<string, chrome.storage.StorageChange>,
      area: string,
    ) => {
      if (area !== "sync") return;
      const next: StorageMap = {};
      let touched = false;
      for (const key of keys) {
        if (changes[key]) {
          next[key] = changes[key].newValue;
          touched = true;
        }
      }
      if (touched) listener(next);
    };
    chrome.storage.onChanged.addListener(handler);
    return () => chrome.storage.onChanged.removeListener(handler);
  }

  const handler = (event: StorageEvent) => {
    if (!event.key || !keys.includes(event.key)) return;
    try {
      listener({
        [event.key]: event.newValue ? JSON.parse(event.newValue) : null,
      });
    } catch {
      listener({ [event.key]: null });
    }
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}
