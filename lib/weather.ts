import "server-only";
import { cacheLife } from "next/cache";
import { profile } from "@/data/profile";
import { kindOf, type WeatherKind } from "./weather-kinds";

// The current weather where the owner lives, from Open-Meteo, which needs no key. Fetched on the server
// at most once every 30 minutes.

// The tests put a stand-in server here.
const API = process.env.WEATHER_API_URL || "https://api.open-meteo.com";

export type Weather = { temperature: number; kind: WeatherKind; night: boolean };

type Forecast = { current?: { temperature_2m?: number; weather_code?: number; is_day?: number } };

async function request(): Promise<Forecast | null> {
  const query = new URLSearchParams({
    latitude: `${profile.coordinates.latitude}`,
    longitude: `${profile.coordinates.longitude}`,
    current: "temperature_2m,weather_code,is_day",
  });
  try {
    const response = await fetch(`${API}/v1/forecast?${query}`, {
      headers: { "User-Agent": "portfolio-site" },
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok) return (await response.json()) as Forecast;
    console.warn(`Open-Meteo: ${response.status}`);
  } catch {
    console.warn("Open-Meteo: no response");
  }
  return null;
}

// Null when it can't be loaded or makes no sense.
export async function getWeather(): Promise<Weather | null> {
  "use cache";

  const current = (await request())?.current;
  const kind = kindOf(current?.weather_code);
  if (!kind || typeof current?.temperature_2m !== "number") {
    cacheLife("minutes");
    return null;
  }
  // Older than an hour, it is loaded again before anyone sees it.
  cacheLife({ stale: 300, revalidate: 1800, expire: 3600 });
  return { temperature: Math.round(current.temperature_2m), kind, night: current.is_day === 0 };
}
