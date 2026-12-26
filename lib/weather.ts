import "server-only";
import { cacheLife } from "next/cache";
import { profile } from "@/data/profile";

// The current weather where the owner lives, from Open-Meteo, which needs no key. Fetched on the server
// at most once every 30 minutes.

// The tests put a stand-in server here.
const API = process.env.WEATHER_API_URL || "https://api.open-meteo.com";

// Kinds, not labels: the text for each language is in lib/text/pages.ts.
export type WeatherKind = "clear" | "partly" | "cloudy" | "fog" | "drizzle" | "rain" | "storm";
export type Weather = { temperature: number; kind: WeatherKind; night: boolean };

// The WMO codes Open-Meteo uses. Snow is left out, as Jambi is on the equator.
function kindOf(code: number | undefined): WeatherKind | undefined {
  switch (code) {
    case 0: case 1: return "clear";
    case 2: return "partly";
    case 3: return "cloudy";
    case 45: case 48: return "fog";
    case 51: case 53: case 55: case 56: case 57: return "drizzle";
    case 61: case 63: case 65: case 66: case 67: case 80: case 81: case 82: return "rain";
    case 95: case 96: case 99: return "storm";
  }
}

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
