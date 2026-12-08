/**
 * Where the globe looks for each "where" filter value: [lng, lat], and how far
 * to zoom in past "the whole globe fits the panel" (see fitZoom).
 */
export const VIEWS: Record<string, { center: [number, number]; zoomIn: number }> = {
  all: { center: [-97, 48], zoomIn: 0.12 },
  outside: { center: [-35, 40], zoomIn: 0 },
  bc: { center: [-124.5, 53.2], zoomIn: 1.9 },
  ab: { center: [-114.5, 54.5], zoomIn: 2.1 },
  sk: { center: [-106, 54.2], zoomIn: 2.1 },
  mb: { center: [-97.5, 54.5], zoomIn: 2 },
  on: { center: [-84, 48.5], zoomIn: 1.8 },
  qc: { center: [-71.5, 51.5], zoomIn: 1.6 },
  nb: { center: [-66.3, 46.5], zoomIn: 3.3 },
  ns: { center: [-63.3, 45.2], zoomIn: 3.4 },
  pe: { center: [-63.2, 46.4], zoomIn: 4.2 },
  nl: { center: [-58.5, 51.5], zoomIn: 1.9 },
  yt: { center: [-135, 64], zoomIn: 1.9 },
  nt: { center: [-118, 65.5], zoomIn: 1.4 },
  nu: { center: [-90, 69], zoomIn: 1 },
};

/**
 * The zoom at which the whole globe fits a box, when centred on `lat`.
 * At zoom z the globe is 512 * 2^z / pi pixels across at the equator, and the
 * map enlarges it by 1 / cos(lat) as the centre moves toward a pole.
 */
export function fitZoom(width: number, height: number, lat: number, fill = 1): number {
  const diameter = Math.max(120, Math.min(width, height)) * fill;
  return Math.log2((diameter * Math.PI * Math.cos((lat * Math.PI) / 180)) / 512);
}

/** Label points, by hand: a few countries for bearings, and every province. */
export const COUNTRY_LABELS: [string, number, number][] = [
  ["United States", -99, 39.5],
  ["Mexico", -102.5, 23.8],
  ["Greenland", -41, 73.5],
  ["Iceland", -18.6, 64.9],
  ["United Kingdom", -2.2, 53.6],
  ["France", 2.4, 46.6],
  ["Spain", -3.7, 40.2],
  ["Germany", 10.3, 51.1],
  ["Sweden", 15.5, 62],
  ["Brazil", -52, -10],
  ["Argentina", -65, -35],
  ["Russia", 96, 62],
  ["China", 104, 35.5],
  ["India", 79, 22],
  ["Japan", 138.5, 37],
  ["Australia", 134, -25],
  ["Nigeria", 8, 9.5],
  ["South Africa", 24, -30],
  ["Egypt", 30, 26.5],
];

export const PROVINCE_LABELS: [string, string, number, number][] = [
  ["BC", "British Columbia", -125, 54.6],
  ["AB", "Alberta", -114.6, 55],
  ["SK", "Saskatchewan", -106, 54.6],
  ["MB", "Manitoba", -97.6, 55.2],
  ["ON", "Ontario", -86.2, 50.6],
  ["QC", "Quebec", -72, 52.6],
  ["NB", "New Brunswick", -66.4, 46.6],
  ["NS", "Nova Scotia", -63.2, 45.05],
  ["PE", "P.E.I.", -63.25, 46.4],
  ["NL", "Newfoundland and Labrador", -61, 53.6],
  ["YT", "Yukon", -135.6, 63.6],
  ["NT", "Northwest Territories", -119, 64.6],
  ["NU", "Nunavut", -92, 66.5],
];
