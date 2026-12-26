import { describe, expect, it } from "vitest";
import { migrateSettings, mergeSettings } from "../lib/settings/schema";
import { DEFAULT_SETTINGS } from "../lib/settings/defaults";
import { sanitizeHttpUrl, sanitizeHttpsUrl } from "../lib/shortcuts/url";
import { parseSpotifyUrl, spotifySearchUrl } from "../lib/tools/spotify";
import { formatJson, inspectJson, minifyJson } from "../lib/tools/json";
import {
  chunkTextByBytes,
  decodeHtmlEntities,
  detectLanguage,
  resolveSourceLang,
} from "../lib/tools/translate";
import { parseNobitexBtcToman, parseTgjuCurrent } from "../lib/market/tgju";
import { getJalaliEvents } from "../lib/calendar/events";
import {
  isJalaliLeapYear,
  jalaliMonthLength,
  toJalali,
} from "../lib/calendar/jalali";

describe("shortcut URL sanitization", () => {
  it("accepts http(s) URLs and prefixes bare hosts", () => {
    expect(sanitizeHttpUrl("https://example.com")).toBe("https://example.com/");
    expect(sanitizeHttpUrl("example.com/path")).toBe("https://example.com/path");
  });

  it("rejects javascript and data URLs", () => {
    expect(sanitizeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeHttpUrl("data:text/html,hi")).toBeNull();
  });

  it("allows only https for background images", () => {
    expect(sanitizeHttpsUrl("https://cdn.example.com/bg.jpg")).toContain("https://");
    expect(sanitizeHttpsUrl("http://cdn.example.com/bg.jpg")).toBeNull();
  });
});

describe("Spotify URL parsing", () => {
  it("parses web links, intl links, and URIs", () => {
    expect(parseSpotifyUrl("https://open.spotify.com/track/abc123?si=x")).toEqual({
      type: "track",
      id: "abc123",
      url: "https://open.spotify.com/track/abc123",
    });
    expect(
      parseSpotifyUrl("https://open.spotify.com/intl-de/album/xyz"),
    ).toEqual({
      type: "album",
      id: "xyz",
      url: "https://open.spotify.com/album/xyz",
    });
    expect(parseSpotifyUrl("spotify:playlist:xyz")).toEqual({
      type: "playlist",
      id: "xyz",
      url: "https://open.spotify.com/playlist/xyz",
    });
  });

  it("returns null for invalid input and builds a search URL", () => {
    expect(parseSpotifyUrl("https://example.com")).toBeNull();
    expect(spotifySearchUrl("daft punk")).toContain("daft%20punk");
  });
});

describe("settings merge and migration", () => {
  it("fills defaults and bumps schema version", () => {
    const migrated = migrateSettings({ name: "Ada", canvasOpacity: 200 });
    expect(migrated.schemaVersion).toBe(1);
    expect(migrated.name).toBe("Ada");
    expect(migrated.canvasOpacity).toBe(100);
    expect(migrated.searchEngine).toBe(DEFAULT_SETTINGS.searchEngine);
  });

  it("merges a patch onto current settings", () => {
    const next = mergeSettings(DEFAULT_SETTINGS, { city: "Tehran", showCanvas: false });
    expect(next.city).toBe("Tehran");
    expect(next.showCanvas).toBe(false);
    expect(next.preset).toBe("midnight");
  });
});

describe("JSON helpers", () => {
  it("formats, minifies, and inspects objects", () => {
    const raw = '{"b":1,"a":{"c":2}}';
    expect(formatJson(raw, 2, true)).toContain('"a"');
    expect(minifyJson(raw, true)).toBe('{"a":{"c":2},"b":1}');
    expect(inspectJson(JSON.parse(raw)).keys).toBe(2);
  });
});

describe("translate helpers", () => {
  it("detects Persian vs English and chunks long text", () => {
    expect(detectLanguage("سلام دنیا")).toBe("fa");
    expect(detectLanguage("hello world")).toBe("en");
    expect(resolveSourceLang("hello", "auto")).toBe("en");
    expect(decodeHtmlEntities("hello&#10;world")).toBe("hello\nworld");
    const chunks = chunkTextByBytes("word ".repeat(200), 40);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => new TextEncoder().encode(chunk).length <= 40)).toBe(
      true,
    );
  });
});

describe("market parser", () => {
  it("maps TGJU keys and converts rial quotes to toman", () => {
    const quotes = parseTgjuCurrent({
      price_dollar_rl: {
        p: "2,897,100",
        dp: 0,
        dt: "",
        ts: "2026-12-24 00:00:00",
      },
      geram18: { p: "249,314,000", dp: "1.2", dt: "high", ts: "2026-12-24 00:00:00" },
      oil_brent: { p: "90.8", dp: 0.5, dt: "low", ts: "2026-12-25 00:00:00" },
      "crypto-bitcoin": { p: "48946.27", dp: 0.97, dt: "low", ts: "2026-12-26 10:02:17" },
    });

    expect(quotes.map((quote) => quote.id)).toEqual(["usd", "gold", "oil", "btc"]);
    expect(quotes.find((quote) => quote.id === "usd")?.price).toBe(289710);
    expect(quotes.find((quote) => quote.id === "gold")?.price).toBe(24931400);
    expect(quotes.find((quote) => quote.id === "oil")?.price).toBe(90.8);
    expect(quotes.find((quote) => quote.id === "btc")?.price).toBe(48946.27);
    expect(quotes.find((quote) => quote.id === "gold")?.changeDir).toBe("high");
  });

  it("skips missing keys and accepts the legacy Brent key", () => {
    const quotes = parseTgjuCurrent({
      price_dollar_rl: { p: "1000" },
      "energy-brent-oil": { p: "81.2" },
    });

    expect(quotes).toHaveLength(2);
    expect(quotes[0]?.id).toBe("usd");
    expect(quotes[0]?.price).toBe(100);
    expect(quotes[1]?.id).toBe("oil");
    expect(quotes[1]?.price).toBe(81.2);
  });

  it("converts Nobitex BTCIRT rial last trade to toman", () => {
    const quote = parseNobitexBtcToman({ lastTradePrice: "48946000000" });
    expect(quote?.id).toBe("btc");
    expect(quote?.unit).toBe("toman");
    expect(quote?.price).toBe(4894600000);
  });
});

describe("box theme settings", () => {
  it("migrates boxColor and clamps boxOpacity to 0..60", () => {
    const migrated = migrateSettings({ boxColor: "#112233", boxOpacity: 95 });
    expect(migrated.boxColor).toBe("#112233");
    expect(migrated.boxOpacity).toBe(60);

    const low = migrateSettings({ boxOpacity: -10 });
    expect(low.boxOpacity).toBe(0);
    expect(low.boxColor).toBe(DEFAULT_SETTINGS.boxColor);
  });
});

describe("persian calendar", () => {
  it("converts Gregorian dates to Jalali accurately", () => {
    expect(toJalali(2025, 3, 21)).toEqual({ jy: 1404, jm: 1, jd: 1 });
    expect(toJalali(2026, 12, 26)).toEqual({ jy: 1405, jm: 10, jd: 5 });
  });

  it("handles Jalali leap years and month lengths", () => {
    expect(isJalaliLeapYear(1403)).toBe(true);
    expect(jalaliMonthLength(1403, 12)).toBe(30);
    expect(isJalaliLeapYear(1404)).toBe(false);
    expect(jalaliMonthLength(1404, 12)).toBe(29);
    expect(jalaliMonthLength(1405, 1)).toBe(31);
    expect(jalaliMonthLength(1405, 7)).toBe(30);
  });

  it("returns built-in Shamsi occasions for known dates", () => {
    const nowruz = getJalaliEvents(1, 1);
    expect(nowruz.length).toBeGreaterThan(0);
    expect(nowruz[0]?.holiday).toBe(true);

    const yalda = getJalaliEvents(9, 30);
    expect(yalda.some((e) => e.title.includes("یلدا"))).toBe(true);
  });
});
