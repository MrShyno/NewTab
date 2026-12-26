import type { MarketQuote } from "@/lib/market/types";

export function formatQuotePrice(quote: MarketQuote, compact = false): string {
  if (quote.unit === "usd") {
    return quote.price.toLocaleString("en-US", {
      maximumFractionDigits: quote.price >= 1000 ? 0 : 2,
    });
  }
  if (compact && quote.price >= 1_000_000) {
    return `${(quote.price / 1_000_000).toLocaleString("en-US", {
      maximumFractionDigits: 2,
    })}m`;
  }
  return Math.round(quote.price).toLocaleString("en-US");
}

export function formatChange(quote: MarketQuote): string {
  const value = Math.abs(quote.changePct).toFixed(2);
  if (quote.changePct > 0) return `+${value}%`;
  if (quote.changePct < 0) return `-${value}%`;
  if (quote.changeDir === "high") return `+${value}%`;
  if (quote.changeDir === "low") return `-${value}%`;
  return "0.00%";
}

export function changeTone(quote: MarketQuote): "up" | "down" | "flat" {
  if (quote.changePct > 0 || (quote.changePct === 0 && quote.changeDir === "high")) {
    return "up";
  }
  if (quote.changePct < 0 || (quote.changePct === 0 && quote.changeDir === "low")) {
    return "down";
  }
  return "flat";
}
