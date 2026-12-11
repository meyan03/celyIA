import "server-only";
import type { Meteo } from "./types";

// Open-Meteo : service gratuit, sans clé ni donnée personnelle transmise (seulement la ville).
const CODES: Record<number, string> = {
  0: "ciel dégagé", 1: "plutôt dégagé", 2: "partiellement nuageux", 3: "couvert",
  45: "brouillard", 48: "brouillard givrant", 51: "bruine légère", 53: "bruine", 55: "bruine dense",
  61: "pluie faible", 63: "pluie", 65: "forte pluie", 71: "neige faible", 73: "neige", 75: "forte neige",
  80: "averses", 81: "averses", 82: "fortes averses", 95: "orage", 96: "orage avec grêle", 99: "orage avec grêle",
};

export async function getMeteo(ville: string, jour?: string): Promise<Meteo | null> {
  try {
    const geo = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?count=1&language=fr&name=${encodeURIComponent(ville)}`,
      { next: { revalidate: 86400 } },
    ).then((r) => r.json());
    const lieu = geo?.results?.[0];
    if (!lieu) return null;
    const params = new URLSearchParams({
      latitude: String(lieu.latitude),
      longitude: String(lieu.longitude),
      current: "temperature_2m,weather_code",
      daily: "temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code",
      timezone: "Europe/Paris",
      forecast_days: "8",
    });
    const data = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { next: { revalidate: 1800 } }).then((r) => r.json());
    let i = 0;
    if (jour) {
      const idx = (data.daily?.time as string[] | undefined)?.indexOf(jour) ?? -1;
      if (idx === -1) return null;
      i = idx;
    }
    const code = jour && i > 0 ? data.daily.weather_code[i] : data.current.weather_code;
    return {
      ville: lieu.name,
      temperature: Math.round(jour && i > 0 ? (data.daily.temperature_2m_max[i] + data.daily.temperature_2m_min[i]) / 2 : data.current.temperature_2m),
      min: Math.round(data.daily.temperature_2m_min[i]),
      max: Math.round(data.daily.temperature_2m_max[i]),
      pluie: data.daily.precipitation_probability_max[i] ?? 0,
      description: CODES[code] ?? "variable",
    };
  } catch {
    return null;
  }
}
