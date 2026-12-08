import { describe, expect, test } from "bun:test";
import { distanceKm } from "./geo";
import { AREAS, isApplicable, isWhereValue, whereForPlace } from "./regions";
import { buildRoadmap, emptyRoadmap, type RoadmapAnswers } from "./roadmap";

describe("whereForPlace", () => {
  test("Canadian cities map to their province", () => {
    expect(whereForPlace("CA", "BC")).toBe("bc");
    expect(whereForPlace("CA", "ON")).toBe("on");
    expect(whereForPlace("CA", "NU")).toBe("nu");
    expect(whereForPlace("CA", "")).toBe("all");
  });
  test("other countries map to a part of the world", () => {
    expect(whereForPlace("US", "MA")).toBe("usa");
    expect(whereForPlace("GB")).toBe("europe");
    expect(whereForPlace("IN")).toBe("asia");
    expect(whereForPlace("AU")).toBe("oceania");
    expect(whereForPlace("NG")).toBe("africa");
    expect(whereForPlace("BR")).toBe("latam");
    expect(whereForPlace("ZZ")).toBe("outside");
  });
  test("every result is a value the filters accept", () => {
    for (const cc of ["CA", "US", "GB", "IN", "AU", "NG", "BR", "ZZ"])
      expect(isWhereValue(whereForPlace(cc, "BC"))).toBe(true);
    for (const a of AREAS) expect(isWhereValue(a.value)).toBe(true);
  });
});

describe("isApplicable for a part of the world", () => {
  test("keeps that area, online and international; drops the rest", () => {
    expect(isApplicable(["USA"], "usa")).toBe(true);
    expect(isApplicable(["Remote"], "usa")).toBe(true);
    expect(isApplicable(["International"], "europe")).toBe(true);
    expect(isApplicable(["Europe"], "usa")).toBe(false);
    expect(isApplicable(["Canada"], "usa")).toBe(false);
    expect(isApplicable(["BC"], "asia")).toBe(false);
  });
});

describe("near you, by distance", () => {
  const base: RoadmapAnswers = {
    ...emptyRoadmap,
    interests: ["tech", "science"],
    goals: ["challenge"],
    style: "build",
    grade: "11-12",
    format: "in-person",
    time: "weeks",
    cost: "paid-ok",
  };
  const NOW = new Date(2026, 11, 7);

  test("distance is sane", () => {
    expect(Math.round(distanceKm(42.36, -71.06, 40.71, -74.01))).toBeGreaterThan(280);
    expect(Math.round(distanceKm(42.36, -71.06, 40.71, -74.01))).toBeLessThan(320);
  });

  test("a Boston student's local pick is pinned near Boston", () => {
    const r = buildRoadmap(
      { ...base, where: "usa", place: "Boston, Massachusetts", coords: [42.36, -71.06] },
      NOW,
    );
    const pick = r.local;
    expect(pick).not.toBeNull();
    const o = pick!.opportunity;
    expect(o.place).toBeDefined();
    expect(pick!.reasons[0]).toBe("Near you in Boston, Massachusetts");
    expect(distanceKm(42.36, -71.06, o.place!.lat, o.place!.lng)).toBeLessThanOrEqual(150);
  });

  test("skipping the question still builds a board", () => {
    const r = buildRoadmap({ ...base, where: "all" }, NOW);
    expect(r.online).not.toBeNull();
    expect(r.local).not.toBeNull();
  });
});
