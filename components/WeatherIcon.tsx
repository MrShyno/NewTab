import { weatherKind } from "@/lib/weather/codes";

export function WeatherIcon({ code }: { code: number | null }) {
  const kind = code == null ? "clear" : weatherKind(code);
  return (
    <div
      className={`weather-icon weather-icon-${kind}`}
      aria-hidden="true"
      id="weatherIcon"
    >
      {kind === "clear" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      ) : null}
      {kind === "cloud" || kind === "fog" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M7 18h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6-1.5A3.5 3.5 0 0 0 7 18z" />
        </svg>
      ) : null}
      {kind === "rain" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M7 15h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6-1.5A3.5 3.5 0 0 0 7 15z" />
          <path d="M8 18v2M12 18v3M16 18v2" />
        </svg>
      ) : null}
      {kind === "snow" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M12 3v18M5 7l14 10M19 7 5 17" />
        </svg>
      ) : null}
      {kind === "storm" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M7 14h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6-1.5A3.5 3.5 0 0 0 7 14z" />
          <path d="M13 13 10 18h3l-1 4 5-7h-3l1-2z" />
        </svg>
      ) : null}
    </div>
  );
}
