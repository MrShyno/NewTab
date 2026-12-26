import type { MarketQuote, MarketQuoteId, MarketUnit } from "@/lib/market/types";

type TgjuEntry = {
  p?: unknown;
  d?: unknown;
  dp?: unknown;
  dt?: unknown;
  ts?: unknown;
};

const QUOTE_DEFS: Array<{
  id: MarketQuoteId;
  keys: string[];
  label: string;
  shortLabel: string;
  unit: MarketUnit;
  rialToToman: boolean;
}> = [
  {
    id: "usd",
    keys: ["price_dollar_rl"],
    label: "USD",
    shortLabel: "USD",
    unit: "toman",
    rialToToman: true,
  },
  {
    id: "gold",
    keys: ["geram18"],
    label: "Gold 18k",
    shortLabel: "Gold",
    unit: "toman",
    rialToToman: true,
  },
  {
    id: "oil",
    keys: ["oil_brent", "energy-brent-oil"],
    label: "Brent oil",
    shortLabel: "Oil",
    unit: "usd",
    rialToToman: false,
  },
  {
    id: "btc",
    keys: ["crypto-bitcoin"],
    label: "Bitcoin",
    shortLabel: "BTC",
    unit: "usd",
    rialToToman: false,
  },
];

export function parseMarketNumber(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value !== "string") return null;
  const normalized = value.replace(/,/g, "").trim();
  if (!normalized) return null;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

function parseEntry(
  entry: unknown,
  rialToToman: boolean,
): Omit<MarketQuote, "id" | "label" | "shortLabel" | "unit"> | null {
  if (!entry || typeof entry !== "object") return null;
  const item = entry as TgjuEntry;
  const raw = parseMarketNumber(item.p);
  if (raw == null || raw <= 0) return null;
  const changePct = parseMarketNumber(item.dp) ?? 0;
  const dir = item.dt === "high" || item.dt === "low" ? item.dt : "";
  return {
    price: rialToToman ? raw / 10 : raw,
    changePct,
    changeDir: dir,
    updatedAt: typeof item.ts === "string" ? item.ts : "",
  };
}

export function parseTgjuCurrent(current: unknown): MarketQuote[] {
  if (!current || typeof current !== "object") return [];
  const map = current as Record<string, unknown>;
  const quotes: MarketQuote[] = [];

  for (const def of QUOTE_DEFS) {
    const entry = def.keys.map((key) => map[key]).find(Boolean);
    const parsed = parseEntry(entry, def.rialToToman);
    if (!parsed) continue;
    quotes.push({
      id: def.id,
      label: def.label,
      shortLabel: def.shortLabel,
      unit: def.unit,
      ...parsed,
    });
  }

  return quotes;
}

export function parseNobitexBtcToman(payload: unknown): MarketQuote | null {
  if (!payload || typeof payload !== "object") return null;
  const last = parseMarketNumber((payload as { lastTradePrice?: unknown }).lastTradePrice);
  if (last == null || last <= 0) return null;
  return {
    id: "btc",
    label: "Bitcoin",
    shortLabel: "BTC",
    price: last / 10,
    unit: "toman",
    changePct: 0,
    changeDir: "",
    updatedAt: "",
  };
}
