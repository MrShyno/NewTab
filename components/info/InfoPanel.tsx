import { WeatherIcon } from "@/components/WeatherIcon";
import { PersianCalendar } from "@/components/info/PersianCalendar";
import { TOOLS, type ToolId } from "@/components/tools/registry";
import { Panel } from "@/components/ui/Panel";
import type { WeatherSnapshot } from "@/lib/weather/client";

type Props = {
  now: Date | null;
  weather: WeatherSnapshot | null;
  weatherStatus: string;
  onOpenTool: (id: ToolId) => void;
};

export function InfoPanel({ now, weather, weatherStatus, onOpenTool }: Props) {
  return (
    <Panel
      side="r"
      animate="3"
      title="Info"
      icon={
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      }
    >
      <div className="clock">
        <div className="time">
          {now
            ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "--:--"}
        </div>
        <div className="date">
          {now
            ? now.toLocaleDateString([], {
                weekday: "long",
                month: "short",
                day: "numeric",
              })
            : "---"}
        </div>
      </div>
      <div className="weather glass-inset">
        <WeatherIcon code={weather?.weathercode ?? null} />
        <div>
          <div className="weather-temp">
            {weather ? `${weather.temperature}°C` : "--°C"}
          </div>
          <div className="weather-desc">{weatherStatus}</div>
        </div>
      </div>
      <PersianCalendar now={now} />
      <div className="section-label">Tools</div>
      <div className="widget-grid">
        {TOOLS.map((item) => (
          <button
            key={item.id}
            className="widget-btn"
            data-widget={item.id}
            title={item.title}
            onClick={() => onOpenTool(item.id)}
          >
            <span className="widget-icon" aria-hidden="true">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </Panel>
  );
}
