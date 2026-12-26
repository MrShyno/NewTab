"use client";

import { useEffect, useMemo, useState } from "react";
import { IconButton } from "@/components/ui";
import {
  loadMarket,
  readMarketCache,
  readMarketUi,
  saveMarketUi,
} from "@/lib/market/client";
import { changeTone, formatChange, formatQuotePrice } from "@/lib/market/format";
import type { MarketQuote, MarketQuoteId, MarketSnapshot } from "@/lib/market/types";

const QUOTE_ORDER: MarketQuoteId[] = ["usd", "gold", "oil", "btc"];

const PLACEHOLDERS: Record<MarketQuoteId, Pick<MarketQuote, "id" | "label" | "shortLabel" | "unit">> = {
  usd: { id: "usd", label: "USD", shortLabel: "USD", unit: "toman" },
  gold: { id: "gold", label: "Gold 18k", shortLabel: "Gold", unit: "toman" },
  oil: { id: "oil", label: "Brent oil", shortLabel: "Oil", unit: "usd" },
  btc: { id: "btc", label: "Bitcoin", shortLabel: "BTC", unit: "usd" },
};

function unitLabel(quote: Pick<MarketQuote, "id" | "unit">): string {
  if (quote.id === "gold") return "toman/g";
  if (quote.id === "oil") return "USD/bbl";
  return quote.unit === "usd" ? "USD" : "toman";
}

function formatUpdatedAt(fetchedAt: number): string {
  return new Date(fetchedAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function quoteMap(snapshot: MarketSnapshot | null): Map<MarketQuoteId, MarketQuote> {
  return new Map((snapshot?.quotes ?? []).map((quote) => [quote.id, quote]));
}

export function MarketTicker() {
  const [snapshot, setSnapshot] = useState<MarketSnapshot | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const quotes = useMemo(() => quoteMap(snapshot), [snapshot]);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const [cache, prefs] = await Promise.all([readMarketCache(), readMarketUi()]);
      if (cancelled) return;
      if (cache) setSnapshot(cache);
      setCollapsed(prefs.collapsed);

      try {
        const result = await loadMarket(false);
        if (cancelled) return;
        setSnapshot(result.snapshot);
        setError(result.error ?? "");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Market unavailable");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  async function refresh() {
    if (refreshing) return;
    setRefreshing(true);
    try {
      const result = await loadMarket(true);
      setSnapshot(result.snapshot);
      setError(result.error ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Market unavailable");
    } finally {
      setRefreshing(false);
    }
  }

  async function setCollapsedState(next: boolean) {
    setCollapsed(next);
    await saveMarketUi({ collapsed: next });
  }

  const status = error
    ? snapshot
      ? "Showing last saved quotes"
      : error
    : loading && !snapshot
      ? "Loading markets…"
      : snapshot
        ? `${snapshot.source} · ${formatUpdatedAt(snapshot.fetchedAt)}`
        : "Market unavailable";

  if (collapsed) {
    return (
      <button
        type="button"
        className="market-ticker market-ticker-min glass"
        onClick={() => void setCollapsedState(false)}
        aria-expanded="false"
        aria-label="Expand market quotes"
      >
        <span className="market-min-label">Markets</span>
        <span className="market-min-prices">
          {QUOTE_ORDER.map((id) => {
            const quote = quotes.get(id);
            return (
              <span key={id} className="market-min-item">
                <span className="market-min-key">{PLACEHOLDERS[id].shortLabel}</span>
                <span className="market-min-value">
                  {quote ? formatQuotePrice(quote, true) : "—"}
                </span>
              </span>
            );
          })}
        </span>
        <span className="market-chevron" aria-hidden="true">
          ▾
        </span>
      </button>
    );
  }

  return (
    <section className="market-ticker glass" aria-label="Live market quotes">
      <div className="market-grid">
        {QUOTE_ORDER.map((id) => {
          const quote = quotes.get(id);
          const tone = quote ? changeTone(quote) : "flat";
          return (
            <article key={id} className="market-cell">
              <div className="market-cell-label">{PLACEHOLDERS[id].label}</div>
              <div className="market-cell-price">
                {quote ? formatQuotePrice(quote) : loading ? "…" : "—"}
              </div>
              <div className="market-cell-meta">
                <span className="market-cell-unit">{unitLabel(quote ?? PLACEHOLDERS[id])}</span>
                <span className={`market-cell-change ${tone}`}>
                  {quote ? formatChange(quote) : "—"}
                </span>
              </div>
            </article>
          );
        })}
      </div>
      <footer className="market-footer">
        <div className={`market-status${error ? " is-error" : ""}`}>{status}</div>
        <div className="market-actions">
          <IconButton
            label="Refresh market quotes"
            className="market-icon-btn"
            disabled={refreshing || loading}
            onClick={() => void refresh()}
          >
            ↻
          </IconButton>
          <IconButton
            label="Minimize market quotes"
            className="market-icon-btn"
            onClick={() => void setCollapsedState(true)}
          >
            ▴
          </IconButton>
        </div>
      </footer>
    </section>
  );
}
