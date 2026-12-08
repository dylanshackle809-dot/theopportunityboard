import type { Map as MapboxMap } from "mapbox-gl";
import type { FeatureCollection } from "geojson";

/** The globe's colours: bright blue water, white land, yellow for the picked province. */
export const GLOBE = {
  sea: "#2f66ff",
  land: "#ffffff",
  provinceHover: "#ffeb99",
  provinceActive: "#ffc61a",
  provinceLine: "#1a3fd1",
};

export const STYLE_URL = "mapbox://styles/mapbox/standard";

/**
 * Mapbox Standard, recoloured to the brand. Its defaults lean warm (peach
 * shops, beige schools and buildings), so every area colour is set to a cool
 * or bright value: no cream anywhere.
 */
export const STANDARD_CONFIG: Record<string, string | boolean | number> = {
  lightPreset: "day",
  colorWater: GLOBE.sea,
  colorLand: GLOBE.land,
  colorGreenspace: "#c9f2dc",
  colorCommercial: "#eef1f8",
  colorEducation: "#e9eeff",
  colorMedical: "#ffe7e4",
  colorIndustrial: "#eceef4",
  colorBuildings: "#e9ecf4",
  colorAdminBoundaries: "#7c9bff",
  colorPlaceLabels: "#0f1222",
  colorMotorways: "#a9b8e6",
  colorTrunks: "#b7c3e8",
  colorRoads: "#d3daf0",
  show3dObjects: false,
  showPointOfInterestLabels: false,
  showTransitLabels: false,
};

/** A light sky around the globe, so it sits on white pages without a dark void. */
export const FOG = {
  range: [0.8, 8] as [number, number],
  color: "#ffffff",
  "high-color": "#c7d6ff",
  "space-color": "#f4f6fb",
  "horizon-blend": 0.05,
  "star-intensity": 0,
};

/** Province shapes, drawn see-through until hovered or picked. */
export function addProvinceLayers(map: MapboxMap, provinces: FeatureCollection) {
  map.addSource("provinces", { type: "geojson", data: provinces, promoteId: "code" });
  map.addLayer({
    id: "province-fill",
    type: "fill",
    source: "provinces",
    slot: "bottom",
    paint: {
      "fill-color": [
        "case",
        ["boolean", ["feature-state", "active"], false],
        GLOBE.provinceActive,
        GLOBE.provinceHover,
      ],
      "fill-opacity": [
        "case",
        ["boolean", ["feature-state", "active"], false],
        0.75,
        ["boolean", ["feature-state", "hover"], false],
        0.7,
        0,
      ],
      "fill-emissive-strength": 1,
    },
  });
  map.addLayer({
    id: "province-line",
    type: "line",
    source: "provinces",
    slot: "bottom",
    paint: {
      "line-color": GLOBE.provinceLine,
      "line-width": 1.6,
      "line-opacity": ["case", ["boolean", ["feature-state", "active"], false], 0.9, 0],
      "line-emissive-strength": 1,
    },
  });
}
