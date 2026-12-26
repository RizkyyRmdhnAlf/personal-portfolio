import { formatNumber } from "@/lib/format";
import { getText } from "@/lib/text/server";
import { getWeather, type WeatherKind } from "@/lib/weather";

const cloud = "M13 38a8 8 0 0 1-.6-16A11 11 0 0 1 33.6 19.4 9.4 9.4 0 0 1 35 38Z";

// Flat paper shapes, like the rest of the artwork.
function WeatherIcon({ kind, night }: { kind: WeatherKind; night: boolean }) {
  const clear = kind === "clear";
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" data-weather={kind} className="size-[calc(var(--cell)*0.32)]">
      {(clear || kind === "partly") && (
        <g fill="var(--art-ochre)" transform={clear ? undefined : "translate(11 -2) scale(0.8)"}>
          {night ? <path d="M29 7a17 17 0 1 0 12 24A15 15 0 0 1 29 7Z" /> : (
            <>
              <circle cx="24" cy="24" r="10" />
              {Array.from({ length: 8 }, (_, index) => (
                <rect key={index} x="22.5" y="4" width="3" height="6.5" rx="1.5" transform={`rotate(${index * 45} 24 24)`} />
              ))}
            </>
          )}
        </g>
      )}
      {!clear && <path d={cloud} fill={kind === "partly" ? "var(--art-moss)" : "var(--art-lake)"} transform={kind === "partly" || kind === "cloudy" ? "translate(0 3)" : "translate(0 -6)"} />}
      {kind === "fog" && <path d="M9 37h26M14 43h26" stroke="var(--art-moss)" strokeWidth="3" strokeLinecap="round" />}
      {kind === "drizzle" && <path d="M17 36v3M25 40v3M33 36v3" stroke="var(--art-moss)" strokeWidth="3" strokeLinecap="round" />}
      {kind === "rain" && <path d="m17 36-3 7M25 36l-3 7M33 36l-3 7" stroke="var(--art-moss)" strokeWidth="3" strokeLinecap="round" />}
      {kind === "storm" && <path d="m26 27-9 11h6l-3 9 10-12h-6l4-8Z" fill="var(--art-ochre)" />}
    </svg>
  );
}

// In the clock widget. Nothing at all when the weather can't be loaded.
export async function Weather() {
  const weather = await getWeather();
  if (!weather) return null;
  const { language, text: { weather: text } } = await getText();
  const { temperature, kind, night } = weather;
  return (
    // Open-Meteo asks for a link next to its data.
    <a href="https://open-meteo.com/" title={text.source} className="site-link flex shrink-0 flex-col items-end justify-between text-right text-(length:--tile-text) leading-[1.43]">
      <WeatherIcon kind={kind} night={night} />
      <span>
        <span className="sr-only">{text.label} </span>
        <span className="font-medium">{formatNumber(temperature, language)}°C</span>
        <span className="block text-muted-foreground">{text.kinds[kind]}</span>
      </span>
    </a>
  );
}
