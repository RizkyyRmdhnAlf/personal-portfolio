// Kinds, not labels: the text for each language is in lib/text/pages.ts.
export type WeatherKind = "clear" | "partly" | "cloudy" | "fog" | "drizzle" | "rain" | "snow" | "storm";

// Every WMO code Open-Meteo uses.
export function kindOf(code: number | undefined): WeatherKind | undefined {
  switch (code) {
    case 0: case 1: return "clear";
    case 2: return "partly";
    case 3: return "cloudy";
    case 45: case 48: return "fog";
    case 51: case 53: case 55: case 56: case 57: return "drizzle";
    case 61: case 63: case 65: case 66: case 67: case 80: case 81: case 82: return "rain";
    case 71: case 73: case 75: case 77: case 85: case 86: return "snow";
    case 95: case 96: case 99: return "storm";
  }
}
