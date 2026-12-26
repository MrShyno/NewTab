import type { SearchEngineId } from "@/lib/settings/types";

export const SEARCH_ENGINES: Record<
  SearchEngineId,
  { action: string; param: string; placeholder: string }
> = {
  google: {
    action: "https://www.google.com/search",
    param: "q",
    placeholder: "Search Google…",
  },
  duckduckgo: {
    action: "https://duckduckgo.com/",
    param: "q",
    placeholder: "Search DuckDuckGo…",
  },
  bing: {
    action: "https://www.bing.com/search",
    param: "q",
    placeholder: "Search Bing…",
  },
  youtube: {
    action: "https://www.youtube.com/results",
    param: "search_query",
    placeholder: "Search YouTube…",
  },
};
