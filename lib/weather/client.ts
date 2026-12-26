import { fetchJson } from "@/lib/http";
import { STORAGE_KEYS } from "@/lib/storage/keys";
import { storageGet, storageSet } from "@/lib/storage";
import { weatherLabel } from "@/lib/weather/codes";

const WEATHER_TTL_MS = 30 * 60 * 1000;

export type WeatherSnapshot = {
  temperature: number;
  weathercode: number;
  label: string;
  city: string;
  latitude: number;
  longitude: number;
  fetchedAt: number;
};

type ForecastResponse = {
  current_weather?: {
    temperature: number;
    weathercode: number;
  };
};

type GeocodeResponse = {
  results?: Array<{
    latitude: number;
    longitude: number;
    name: string;
  }>;
};

export async function readWeatherCache(): Promise<WeatherSnapshot | null> {
  const cached = await storageGet<WeatherSnapshot>(STORAGE_KEYS.weather);
  if (!cached || typeof cached.fetchedAt !== "number") return null;
  return cached;
}

export function isWeatherFresh(
  cache: WeatherSnapshot | null,
  city: string,
): cache is WeatherSnapshot {
  if (!cache) return false;
  if (Date.now() - cache.fetchedAt > WEATHER_TTL_MS) return false;
  return cache.city.trim().toLowerCase() === city.trim().toLowerCase();
}

async function geocodeCity(city: string) {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
    encodeURIComponent(city) +
    "&count=1";
  const data = await fetchJson<GeocodeResponse>(url);
  const hit = data.results?.[0];
  if (!hit) throw new Error("City not found");
  return hit;
}

function getBrowserLocation(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Location unavailable"));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 8000,
      maximumAge: 10 * 60 * 1000,
    });
  });
}

export async function loadWeather(city: string): Promise<WeatherSnapshot> {
  const cached = await readWeatherCache();
  if (isWeatherFresh(cached, city)) return cached;

  let latitude: number;
  let longitude: number;
  let labelCity = city.trim();

  if (labelCity) {
    const geo = await geocodeCity(labelCity);
    latitude = geo.latitude;
    longitude = geo.longitude;
    labelCity = geo.name || labelCity;
  } else {
    try {
      const pos = await getBrowserLocation();
      latitude = pos.coords.latitude;
      longitude = pos.coords.longitude;
    } catch {
      throw new Error("Allow location or set a city for weather");
    }
  }

  const forecast = await fetchJson<ForecastResponse>(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`,
  );
  const current = forecast.current_weather;
  if (!current) throw new Error("Weather unavailable");

  const snapshot: WeatherSnapshot = {
    temperature: Math.round(current.temperature),
    weathercode: current.weathercode,
    label: weatherLabel(current.weathercode),
    city: labelCity,
    latitude,
    longitude,
    fetchedAt: Date.now(),
  };
  await storageSet(STORAGE_KEYS.weather, snapshot);
  return snapshot;
}
