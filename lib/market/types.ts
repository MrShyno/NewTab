export type MarketQuoteId = "usd" | "gold" | "oil" | "btc";

export type MarketUnit = "toman" | "usd";

export type MarketQuote = {
  id: MarketQuoteId;
  label: string;
  shortLabel: string;
  price: number;
  unit: MarketUnit;
  changePct: number;
  changeDir: "high" | "low" | "";
  updatedAt: string;
};

export type MarketSnapshot = {
  quotes: MarketQuote[];
  source: string;
  fetchedAt: number;
};

export type MarketUiPrefs = {
  collapsed: boolean;
};
