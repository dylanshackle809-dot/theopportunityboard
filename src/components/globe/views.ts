/**
 * Where the globe looks for each "where" filter value: [lng, lat], and how far
 * to zoom in past "the whole globe fits the panel" (see fitZoom).
 */
export const VIEWS: Record<string, { center: [number, number]; zoomIn: number }> = {
  all: { center: [-97, 48], zoomIn: 0.12 },
  outside: { center: [-35, 40], zoomIn: 0 },
  usa: { center: [-97, 39], zoomIn: 1.3 },
  europe: { center: [12, 50], zoomIn: 2.1 },
  asia: { center: [95, 34], zoomIn: 0.9 },
  oceania: { center: [145, -28], zoomIn: 1.5 },
  africa: { center: [20, 3], zoomIn: 1.1 },
  latam: { center: [-65, -14], zoomIn: 0.9 },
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
