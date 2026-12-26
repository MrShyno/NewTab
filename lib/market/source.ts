import { fetchJson } from "@/lib/http";
import { parseNobitexBtcToman, parseTgjuCurrent } from "@/lib/market/tgju";
import type { MarketSnapshot } from "@/lib/market/types";

export const TGJU_HOSTS = [
  "https://call1.tgju.org/ajax.json",
  "https://call2.tgju.org/ajax.json",
  "https://call3.tgju.org/ajax.json",
  "https://call4.tgju.org/ajax.json",
] as const;

type TgjuResponse = {
  current?: unknown;
};

export async function fetchTgjuSnapshot(): Promise<MarketSnapshot> {
  let lastError: unknown;

  for (const url of TGJU_HOSTS) {
    try {
      const data = await fetchJson<TgjuResponse>(url);
      const quotes = parseTgjuCurrent(data.current);
      if (!quotes.length) {
        throw new Error("TGJU returned no usable quotes");
      }
      if (!quotes.some((quote) => quote.id === "btc")) {
        try {
          const book = await fetchJson<unknown>(
            "https://apiv2.nobitex.ir/v3/orderbook/BTCIRT",
          );
          const fallback = parseNobitexBtcToman(book);
          if (fallback) quotes.push(fallback);
        } catch {
          /* keep TGJU quotes even if BTC fallback fails */
        }
      }
      return { quotes, source: "TGJU", fetchedAt: Date.now() };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Market unavailable");
}
