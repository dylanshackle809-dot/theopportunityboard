import { describe, expect, test } from "bun:test";
import { buildRoadmap, emptyRoadmap, isComplete, isEligible, type RoadmapAnswers } from "./roadmap";
import { opportunities } from "./opportunities";
import { PROVINCES } from "./regions";

const NOW = new Date(2026, 11, 7);

const base: RoadmapAnswers = {
  interests: ["tech", "science"],
  goals: ["challenge"],
  style: "build",
  grade: "11-12",
  where: "bc",
  place: null,
  coords: null,
  format: "either",
  time: "weeks",
  cost: "paid-ok",
};

describe("buildRoadmap", () => {
  test("same answers give the same picks", () => {
    const a = buildRoadmap(base, NOW);
    const b = buildRoadmap({ ...base }, NOW);
    expect(a.online?.opportunity.id).toBe(b.online?.opportunity.id);
    expect(a.local?.opportunity.id).toBe(b.local?.opportunity.id);
    expect(a.organization?.partner.name).toBe(b.organization?.partner.name);
    expect(a.profile?.id).toBe(b.profile?.id);
  });

  test("returns one online, one organization and one local pick", () => {
    const r = buildRoadmap(base, NOW);
    expect(r.online?.opportunity.region).toContain("Remote");
    expect(r.organization).not.toBeNull();
    expect(r.local?.kind).toBe("local");
    expect(r.local?.opportunity.region).not.toContain("Remote");
    expect(r.local?.opportunity.id).not.toBe(r.online?.opportunity.id);
  });

  test("every pick explains itself", () => {
    const r = buildRoadmap(base, NOW);
    for (const pick of [r.online, r.local]) expect(pick?.reasons.length).toBeGreaterThan(0);
    expect(r.organization?.reasons.length).toBeGreaterThan(0);
  });

  test("online only never returns a local pick", () => {
    for (const p of PROVINCES) {
      const r = buildRoadmap({ ...base, where: p.value, format: "online" }, NOW);
      for (const pick of [r.online, r.local]) {
        if (pick) {
          expect(pick.kind).toBe("online");
          expect(pick.opportunity.region).toContain("Remote");
        }
      }
    }
  });

  test("different answers give different results", () => {
    const seen = new Set<string>();
    const variants: Partial<RoadmapAnswers>[] = [
      { interests: ["health"], goals: ["hours"], style: "help" },
      { interests: ["business"], goals: ["money"], style: "compete" },
      { interests: ["writing"], goals: ["summer"], style: "create" },
      { interests: ["environment"], goals: ["experience"], style: "research" },
      { interests: ["policy"], goals: ["challenge"], style: "lead" },
    ];
    for (const v of variants) {
      const r = buildRoadmap({ ...base, ...v }, NOW);
      seen.add(`${r.online?.opportunity.id}-${r.local?.opportunity.id}`);
    }
    expect(seen.size).toBe(variants.length);
  });

  test("local pick is in the student's province when one exists", () => {
    const r = buildRoadmap({ ...base, where: "on" }, NOW);
    expect(r.local?.opportunity.region.some((c) => c === "ON")).toBe(true);
  });
});

describe("isEligible", () => {
  test("free only drops paid programs", () => {
    const paid = opportunities.filter((o) => /paid program/i.test(o.amount));
    expect(paid.length).toBeGreaterThan(0);
    for (const o of paid) expect(isEligible(o, { ...base, cost: "free" }, NOW)).toBe(false);
  });

  test("never suggests something the grade can't apply to", () => {
    const r = buildRoadmap({ ...base, grade: "9-10" }, NOW);
    for (const pick of [r.online, r.local]) {
      expect(pick?.opportunity.gradeLevels).toContain("Grades 9–10");
    }
  });
});

test("isComplete needs every answer", () => {
  expect(isComplete(emptyRoadmap)).toBe(false);
  expect(isComplete(base)).toBe(true);
  expect(isComplete({ ...base, cost: null })).toBe(false);
});
