import { fetchJson } from "@/lib/http";
import { fetchTgjuSnapshot } from "@/lib/market/source";
import type { MarketSnapshot, MarketUiPrefs } from "@/lib/market/types";
import { isExtensionRuntime } from "@/lib/runtime";
import { STORAGE_KEYS } from "@/lib/storage/keys";
import { storageGet, storageSet } from "@/lib/storage";

export const MARKET_TTL_MS = 60_000;

export type MarketLoadResult = {
  snapshot: MarketSnapshot;
  fromCache: boolean;
  error?: string;
};

export async function readMarketCache(): Promise<MarketSnapshot | null> {
  const cached = await storageGet<MarketSnapshot>(STORAGE_KEYS.marketCache);
  if (!cached || !Array.isArray(cached.quotes) || typeof cached.fetchedAt !== "number") {
    return null;
  }
  return cached;
}

export function isMarketFresh(cache: MarketSnapshot | null): cache is MarketSnapshot {
  return Boolean(cache && Date.now() - cache.fetchedAt < MARKET_TTL_MS);
}

export async function readMarketUi(): Promise<MarketUiPrefs> {
  const stored = await storageGet<MarketUiPrefs>(STORAGE_KEYS.marketUi);
  return { collapsed: Boolean(stored?.collapsed) };
}

export async function saveMarketUi(prefs: MarketUiPrefs): Promise<void> {
  await storageSet(STORAGE_KEYS.marketUi, prefs);
}

export async function fetchMarketSnapshot(): Promise<MarketSnapshot> {
  if (isExtensionRuntime()) {
    return fetchTgjuSnapshot();
  }
  return fetchJson<MarketSnapshot>("/api/market");
}

export async function loadMarket(force = false): Promise<MarketLoadResult> {
  const cached = await readMarketCache();
  if (!force && isMarketFresh(cached)) {
    return { snapshot: cached, fromCache: true };
  }

  try {
    const snapshot = await fetchMarketSnapshot();
    await storageSet(STORAGE_KEYS.marketCache, snapshot);
    return { snapshot, fromCache: false };
  } catch (error) {
    if (cached) {
      return {
        snapshot: cached,
        fromCache: true,
        error: error instanceof Error ? error.message : "Market unavailable",
      };
    }
    throw error;
  }
}
