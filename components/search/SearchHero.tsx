import type { RefObject } from "react";
import { MarketTicker } from "@/components/market/MarketTicker";

type Engine = {
  action: string;
  param: string;
  placeholder: string;
};

type Props = {
  greeting: string;
  tagline: string;
  engine: Engine;
  searchRef: RefObject<HTMLInputElement | null>;
};

export function SearchHero({ greeting, tagline, engine, searchRef }: Props) {
  return (
    <div className="search-wrapper" data-animate="2">
      <div className="greeting-block">
        <div className="greeting-text">{greeting}</div>
        {tagline.trim() ? <div className="greeting-sub">{tagline.trim()}</div> : null}
      </div>
      <form className="search-form glass" action={engine.action} method="GET">
        <div className="search-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
        </div>
        <input
          ref={searchRef}
          type="text"
          name={engine.param}
          id="searchInput"
          placeholder={engine.placeholder}
          autoComplete="off"
          aria-label="Search"
        />
        <kbd className="search-hint">↵</kbd>
      </form>
      <MarketTicker />
    </div>
  );
}
