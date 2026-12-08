import { expect, test } from "bun:test";
import { opportunities, type RegionCode } from "./opportunities";
import { PLACE_BY_ID, PLACES } from "./places";

// Rough bounding boxes: [south, north, west, east].
const BOX: Partial<Record<RegionCode, [number, number, number, number]>> = {
  BC: [48.2, 60, -139.1, -114],
  AB: [49, 60, -120, -110],
  SK: [49, 60, -110, -101.3],
  MB: [49, 60, -102.1, -88.9],
  ON: [41.6, 56.9, -95.2, -74.3],
  QC: [44.9, 62.6, -79.8, -57.1],
  NB: [44.5, 48.1, -69.1, -63.7],
  NS: [43.3, 47.1, -66.5, -59.6],
  PE: [45.9, 47.1, -64.5, -61.9],
  NL: [46.6, 60.4, -67.9, -52.6],
  YT: [60, 69.7, -141.1, -123.8],
  NT: [60, 78.8, -136.5, -101.9],
  NU: [51.6, 83.2, -120.7, -61],
  Canada: [41.6, 83.2, -141.1, -52.6],
};
// Open to Canadians, but the program itself takes place abroad.
const HAPPENS_ABROAD = new Set([92]); // Vimy Pilgrimage Award, France

const inside = (lat: number, lng: number, [s, n, w, e]: [number, number, number, number]) =>
  lat >= s && lat <= n && lng >= w && lng <= e;

test("every place has sane coordinates", () => {
  for (const p of Object.values(PLACES)) {
    expect(Math.abs(p.lat)).toBeLessThanOrEqual(90);
    expect(Math.abs(p.lng)).toBeLessThanOrEqual(180);
    // Everything listed is in the northern hemisphere, west of central Europe.
    expect(p.lat).toBeGreaterThan(30);
    expect(p.lng).toBeLessThan(25);
  }
});

test("every mapped id is a real listing", () => {
  const ids = new Set(opportunities.map((o) => o.id));
  for (const id of Object.keys(PLACE_BY_ID)) expect(ids.has(Number(id))).toBe(true);
});

test("a listing limited to Canadian regions is pinned inside one of them", () => {
  for (const o of opportunities) {
    if (!o.place || HAPPENS_ABROAD.has(o.id)) continue;
    const boxes = o.region.map((r) => BOX[r]).filter(Boolean) as [number, number, number, number][];
    // Listings open internationally or online can be anywhere.
    if (boxes.length !== o.region.length) continue;
    const ok = boxes.some((b) => inside(o.place!.lat, o.place!.lng, b));
    if (!ok)
      throw new Error(`${o.id} ${o.name}: ${o.place.name} is outside ${o.region.join(", ")}`);
  }
});

test("online-only listings have no pin", () => {
  for (const o of opportunities) {
    if (o.region.length === 1 && o.region[0] === "Remote") expect(o.place).toBeUndefined();
  }
});
