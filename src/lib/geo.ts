/** City lookup for the "where are you based" inputs, through Mapbox's geocoder. */
import { whereForPlace, type WhereValue } from "./regions";

export interface GeoPlace {
  /** "Boston, Massachusetts, United States" */
  label: string;
  /** "Boston, Massachusetts", for sentences like "Near you in …". */
  short: string;
  lat: number;
  lng: number;
  /** Where the filters should treat this city, see whereForPlace. */
  where: WhereValue;
}

const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN ?? "";
const ENDPOINT = "https://api.mapbox.com/search/geocode/v6";

interface Feature {
  properties?: {
    name?: string;
    full_address?: string;
    place_formatted?: string;
    coordinates?: { latitude: number; longitude: number };
    context?: {
      region?: { name?: string; region_code?: string };
      country?: { name?: string; country_code?: string };
    };
  };
}

function toPlace(f: Feature): GeoPlace | null {
  const p = f.properties;
  const c = p?.coordinates;
  if (!p?.name || !c) return null;
  const region = p.context?.region;
  const country = p.context?.country;
  const label = p.full_address || [p.name, p.place_formatted].filter(Boolean).join(", ");
  return {
    label,
    short: [p.name, region?.name ?? country?.name].filter(Boolean).join(", "),
    lat: c.latitude,
    lng: c.longitude,
    where: whereForPlace(country?.country_code ?? "", region?.region_code ?? ""),
  };
}

async function call(path: string, params: Record<string, string>, signal?: AbortSignal) {
  if (!TOKEN) throw new Error("no map token");
  const qs = new URLSearchParams({ ...params, language: "en", access_token: TOKEN });
  const res = await fetch(`${ENDPOINT}/${path}?${qs}`, { signal });
  if (!res.ok) throw new Error(`geocoder ${res.status}`);
  const body = (await res.json()) as { features?: Feature[] };
  return (body.features ?? []).flatMap((f) => toPlace(f) ?? []);
}

/** Up to five cities matching what the student has typed so far. */
export const searchPlaces = (query: string, signal?: AbortSignal) =>
  call("forward", { q: query, types: "place,locality", limit: "5", autocomplete: "true" }, signal);

/** The city around a point, for "Use my location". */
export const placeAt = async (lat: number, lng: number, signal?: AbortSignal) =>
  (
    await call(
      "reverse",
      { longitude: String(lng), latitude: String(lat), types: "place,locality", limit: "1" },
      signal,
    )
  )[0] ?? null;

/** Straight-line distance in kilometres. */
export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(bLat - aLat) / 2) ** 2 +
    Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(rad(bLng - aLng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export const hasGeocoder = TOKEN !== "";
