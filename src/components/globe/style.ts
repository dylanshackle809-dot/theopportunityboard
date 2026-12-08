import type { StyleSpecification } from "maplibre-gl";
import type { FeatureCollection, MultiLineString } from "geojson";
import { COUNTRY_LABELS, PROVINCE_LABELS } from "./views";

/** The globe's colours. Bright blue sea, white land, yellow for the picked province. */
export const GLOBE = {
  sea: "#2f66ff",
  land: "#ffffff",
  border: "#c5d1ff",
  provinceHover: "#fff4cc",
  provinceActive: "#ffc61a",
  label: "#5b6172",
  provinceLabel: "#1a3fd1",
};

const points = (rows: [string, number, number][]): FeatureCollection => ({
  type: "FeatureCollection",
  features: rows.map(([name, lng, lat]) => ({
    type: "Feature",
    properties: { name },
    geometry: { type: "Point", coordinates: [lng, lat] },
  })),
});

/**
 * One self-contained style: every shape is bundled, so there is no tile
 * server and no key. Labels use the browser's own fonts (no glyph server).
 */
export function buildStyle(
  land: FeatureCollection,
  borders: MultiLineString,
  provinces: FeatureCollection,
): StyleSpecification {
  return {
    version: 8,
    projection: { type: "globe" },
    sky: { "atmosphere-blend": 0 },
    sources: {
      land: { type: "geojson", data: land },
      borders: { type: "geojson", data: { type: "Feature", properties: {}, geometry: borders } },
      provinces: { type: "geojson", data: provinces, promoteId: "code" },
      countryLabels: { type: "geojson", data: points(COUNTRY_LABELS) },
      provinceLabels: {
        type: "geojson",
        data: points(PROVINCE_LABELS.map(([code, , lng, lat]) => [code, lng, lat])),
      },
    },
    layers: [
      { id: "sea", type: "background", paint: { "background-color": GLOBE.sea } },
      { id: "land", type: "fill", source: "land", paint: { "fill-color": GLOBE.land } },
      {
        id: "borders",
        type: "line",
        source: "borders",
        paint: { "line-color": GLOBE.border, "line-width": 1 },
      },
      {
        id: "province-fill",
        type: "fill",
        source: "provinces",
        paint: {
          "fill-color": [
            "case",
            ["boolean", ["feature-state", "active"], false],
            GLOBE.provinceActive,
            ["boolean", ["feature-state", "hover"], false],
            GLOBE.provinceHover,
            GLOBE.land,
          ],
        },
      },
      {
        id: "province-line",
        type: "line",
        source: "provinces",
        paint: { "line-color": GLOBE.border, "line-width": 1 },
      },
      {
        id: "country-labels",
        type: "symbol",
        source: "countryLabels",
        minzoom: 1.4,
        layout: {
          "text-field": ["get", "name"],
          "text-font": ["Inter", "system-ui", "sans-serif"],
          "text-size": 11,
          "text-letter-spacing": 0.02,
        },
        paint: { "text-color": GLOBE.label, "text-halo-color": "#ffffff", "text-halo-width": 1.2 },
      },
      {
        id: "province-labels",
        type: "symbol",
        source: "provinceLabels",
        minzoom: 2.3,
        layout: {
          "text-field": ["get", "name"],
          "text-font": ["Inter", "system-ui", "sans-serif"],
          "text-size": 12,
          "text-allow-overlap": false,
        },
        paint: {
          "text-color": GLOBE.provinceLabel,
          "text-halo-color": "#ffffff",
          "text-halo-width": 1.4,
        },
      },
    ],
  };
}
