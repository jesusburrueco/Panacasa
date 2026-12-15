/**
 * Geocodificacion de direcciones con Nominatim (OpenStreetMap, sin API key).
 * Se usa desde el navegador del admin. Politica de uso: max. 1 peticion por
 * segundo, por eso las busquedas en lote esperan entre llamadas.
 */
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

export const NOMINATIM_DELAY_MS = 1100;

export interface GeocodeResult {
  lat: number;
  lng: number;
  label: string;
}

export async function geocodeAddress(
  query: string,
  signal?: AbortSignal
): Promise<GeocodeResult | null> {
  const params = new URLSearchParams({
    q: query,
    format: "json",
    limit: "1",
    countrycodes: "es",
    "accept-language": "es",
  });

  const response = await fetch(`${NOMINATIM_URL}?${params}`, { signal });
  if (!response.ok) throw new Error(`Nominatim ${response.status}`);
  const data: { lat: string; lon: string; display_name: string }[] = await response.json();
  const first = data[0];
  return first ? { lat: Number(first.lat), lng: Number(first.lon), label: first.display_name } : null;
}

export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
