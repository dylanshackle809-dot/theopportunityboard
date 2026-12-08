import type { Opportunity } from "@/lib/opportunities";
import { LOGO_DOMAINS } from "@/lib/logos";
import { logoDomain, monogram } from "@/lib/logoDomain";
import type { GlobePin } from "./types";

/** A globe pin for a listing that has a venue, or none. */
export function toPin(o: Opportunity): GlobePin[] {
  if (!o.place) return [];
  const domain = logoDomain(o);
  return [
    {
      id: o.id,
      name: o.name,
      category: o.category,
      placeName: o.place.name,
      lat: o.place.lat,
      lng: o.place.lng,
      logo: LOGO_DOMAINS.has(domain) ? `/logos/${domain}.webp` : undefined,
      mark: monogram(o.name),
    },
  ];
}
