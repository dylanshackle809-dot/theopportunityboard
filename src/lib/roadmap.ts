/**
 * Roadmap quiz scoring for /start. Pure data and functions, no React.
 *
 * Eight answers in, three picks out: one you can do online, one student
 * organization, and one near you. Each pick carries the reasons it was chosen,
 * built from the answers it matched. Deterministic: the same answers always
 * give the same picks, and ties break on a hash of the answers so different
 * students never all land on the same fallback.
 *
 * Relative imports on purpose, so `bun test` can load it directly.
 */
import { opportunities, type Opportunity, type RegionCode } from "./opportunities";
import { partners, type Partner } from "./partners";
import { profiles, type Profile } from "./profiles";
import { deadlineUrgency } from "./dates";
import { AREAS, PROVINCES, isApplicable, whereLabel } from "./regions";
import { distanceKm } from "./geo";
import { scoreProfile, type BuildId, type QuizAnswers } from "./match";

/* ------------------------------------------------------------------ */
/*  Questions                                                          */
/* ------------------------------------------------------------------ */

export interface Choice<T extends string = string> {
  id: T;
  label: string;
  hint?: string;
}

export type InterestId =
  | "science"
  | "tech"
  | "health"
  | "business"
  | "writing"
  | "arts"
  | "environment"
  | "community"
  | "policy";

interface InterestDef extends Choice<InterestId> {
  keywords: string[];
  stem?: boolean;
  fields: string[]; // match.ts fieldOptions ids, for the profile pick
}

export const interestOptions: InterestDef[] = [
  {
    id: "science",
    label: "Science and research",
    keywords: ["science", "research", "physics", "chemistry", "biology", "math", "lab"],
    stem: true,
    fields: ["physics", "mathematics", "biology"],
  },
  {
    id: "tech",
    label: "Tech and coding",
    keywords: [
      "coding",
      "computer",
      "programming",
      "software",
      "robot",
      "engineering",
      "tech",
      "ai",
      "hack",
    ],
    stem: true,
    fields: ["computer-science", "engineering"],
  },
  {
    id: "health",
    label: "Health and medicine",
    keywords: ["health", "medic", "hospital", "nurs", "doctor", "first aid", "mental"],
    fields: ["pre-med", "biology"],
  },
  {
    id: "business",
    label: "Business and startups",
    keywords: [
      "business",
      "entrepreneur",
      "startup",
      "venture",
      "finance",
      "marketing",
      "invest",
      "econom",
    ],
    fields: ["business", "economics"],
  },
  {
    id: "writing",
    label: "Writing and journalism",
    keywords: ["writ", "essay", "journal", "poet", "story", "publication", "media"],
    fields: ["linguistics", "public-policy"],
  },
  {
    id: "arts",
    label: "Art, music and film",
    keywords: ["art", "music", "film", "design", "creative", "photo", "theatre", "dance"],
    fields: ["linguistics"],
  },
  {
    id: "environment",
    label: "Environment and climate",
    keywords: ["environment", "climate", "sustainab", "water", "nature", "conservation", "energy"],
    stem: true,
    fields: ["environmental-science"],
  },
  {
    id: "community",
    label: "Helping my community",
    keywords: ["volunteer", "community", "service", "youth", "food", "senior", "charity", "mentor"],
    fields: ["psychology", "public-policy"],
  },
  {
    id: "policy",
    label: "Politics, law and debate",
    keywords: ["policy", "politic", "law", "debate", "model un", "government", "civic", "advocacy"],
    fields: ["political-science", "law"],
  },
];

export type GoalId = "money" | "experience" | "challenge" | "summer" | "hours";

interface GoalDef extends Choice<GoalId> {
  categories: string[];
}

export const goalOptions: GoalDef[] = [
  {
    id: "money",
    label: "Money for school",
    hint: "Scholarships and grants",
    categories: ["scholarships", "grants"],
  },
  {
    id: "experience",
    label: "Real work experience",
    hint: "Internships and co-ops",
    categories: ["internships"],
  },
  {
    id: "challenge",
    label: "Something to compete in",
    hint: "Contests and olympiads",
    categories: ["competitions"],
  },
  {
    id: "summer",
    label: "A summer program",
    hint: "Camps and courses",
    categories: ["summer-programs"],
  },
  {
    id: "hours",
    label: "Volunteer hours",
    hint: "Ongoing or one-off",
    categories: ["volunteering"],
  },
];

export type StyleId = "build" | "compete" | "research" | "lead" | "help" | "create";

interface StyleDef extends Choice<StyleId> {
  keywords: string[];
  build: BuildId;
}

export const styleOptions: StyleDef[] = [
  {
    id: "build",
    label: "Build things",
    hint: "Apps, robots, projects",
    keywords: ["build", "design", "prototype", "project", "app", "hackathon"],
    build: "app",
  },
  {
    id: "compete",
    label: "Compete",
    hint: "Tests, contests, pitches",
    keywords: ["competition", "contest", "olympiad", "challenge", "pitch", "prize"],
    build: "startup",
  },
  {
    id: "research",
    label: "Research",
    hint: "Ask questions, find answers",
    keywords: ["research", "lab", "science fair", "paper", "mentor"],
    build: "research",
  },
  {
    id: "lead",
    label: "Lead",
    hint: "Run teams and events",
    keywords: ["leader", "lead", "council", "conference", "organiz"],
    build: "advocacy",
  },
  {
    id: "help",
    label: "Help people",
    hint: "Teach, tutor, support",
    keywords: ["volunteer", "tutor", "teach", "support", "help", "mentor"],
    build: "teaching",
  },
  {
    id: "create",
    label: "Create",
    hint: "Write, film, make art",
    keywords: ["writ", "art", "film", "music", "creative", "media"],
    build: "art",
  },
];

export type GradeId = "9-10" | "11-12" | "after";

export const gradeOptions: Choice<GradeId>[] = [
  { id: "9-10", label: "Grade 9 or 10" },
  { id: "11-12", label: "Grade 11 or 12" },
  { id: "after", label: "Finished high school", hint: "CEGEP, gap year or university" },
];

const gradeLevelsFor: Record<GradeId, string[]> = {
  "9-10": ["Grades 9–10"],
  "11-12": ["Grades 11–12"],
  after: ["CEGEP", "University"],
};

export type FormatId = "online" | "in-person" | "either";

export const formatOptions: Choice<FormatId>[] = [
  { id: "online", label: "Online", hint: "From home, any time" },
  { id: "in-person", label: "In person", hint: "Near where I live" },
  { id: "either", label: "Either works" },
];

export type TimeId = "hours" | "weekend" | "weeks" | "any";

export const timeOptions: Choice<TimeId>[] = [
  { id: "hours", label: "A few hours", hint: "Apply once and done" },
  { id: "weekend", label: "A day or a weekend", hint: "One event" },
  { id: "weeks", label: "A few weeks", hint: "A summer or a project" },
  { id: "any", label: "As much as it takes" },
];

export type CostId = "free" | "paid-ok";

export const costOptions: Choice<CostId>[] = [
  { id: "free", label: "Free only" },
  { id: "paid-ok", label: "Open to paid programs", hint: "Many have bursaries" },
];

export interface RoadmapAnswers {
  interests: InterestId[]; // up to 3
  goals: GoalId[]; // up to 2
  style: StyleId | null;
  grade: GradeId | null;
  where: string | null; // see WhereValue in regions.ts; "all" when they skipped
  /** The city they picked, e.g. "Boston, Massachusetts"; null if none. */
  place: string | null;
  /** That city's [lat, lng], used to find programs nearby. */
  coords: [number, number] | null;
  format: FormatId | null;
  time: TimeId | null;
  cost: CostId | null;
}

export const emptyRoadmap: RoadmapAnswers = {
  interests: [],
  goals: [],
  style: null,
  grade: null,
  where: null,
  place: null,
  coords: null,
  format: null,
  time: null,
  cost: null,
};

export const MAX_INTERESTS = 3;
export const MAX_GOALS = 2;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));
const interestById = byId(interestOptions);
const goalById = byId(goalOptions);
const styleById = byId(styleOptions);

const text = (o: Opportunity) => `${o.name} ${o.description} ${o.eligibility}`.toLowerCase();
const partnerText = (p: Partner) =>
  `${p.name} ${p.theme} ${p.description} ${p.opportunity} ${p.opportunityType}`.toLowerCase();

const hasWord = (haystack: string, kw: string) =>
  kw.length <= 3 ? new RegExp(`\\b${kw}\\b`).test(haystack) : haystack.includes(kw);

/** Small stable hash (FNV-1a) used to break ties differently for different answers. */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const answerKey = (a: RoadmapAnswers) => JSON.stringify(a);

const isPaid = (o: Opportunity) => /paid program|fee|tuition|registration/i.test(o.amount);

const provinceCode = (where: string | null): RegionCode | null =>
  PROVINCES.find((p) => p.value === where)?.code ?? null;

const isOnline = (o: Opportunity) => o.region.includes("Remote");

/** How far from their city still counts as "near you". */
const NEAR_KM = 150;

const areaCode = (where: string | null): RegionCode | null =>
  AREAS.find((a) => a.value === where)?.code ?? null;

function isLocal(o: Opportunity, a: RoadmapAnswers): boolean {
  if (!a.where) return false;
  // Pinned to a real place: judge by distance from their city.
  if (a.coords && o.place)
    return distanceKm(a.coords[0], a.coords[1], o.place.lat, o.place.lng) <= NEAR_KM;
  // A country-wide listing with no venue isn't "near" a city.
  if (a.coords && areaCode(a.where)) return false;
  if (a.where === "outside")
    return o.region.some((c) => c !== "Remote" && c !== "Canada" && !provinceCode(c.toLowerCase()));
  const code = provinceCode(a.where) ?? areaCode(a.where);
  return code !== null && o.region.includes(code);
}

const TIME_PATTERNS: Record<Exclude<TimeId, "any">, RegExp> = {
  hours: /application|submission|single|self-paced|flexible|online/i,
  weekend: /single day|day|weekend|event|conference|multi-day/i,
  weeks: /week|summer|semester|camp|residential|project|program/i,
};

/* ------------------------------------------------------------------ */
/*  Opportunity scoring                                                */
/* ------------------------------------------------------------------ */

export interface ScoredOpportunity {
  opportunity: Opportunity;
  score: number;
  reasons: string[];
}

/** Hard filters: things the student told us rule an opportunity out. */
export function isEligible(o: Opportunity, a: RoadmapAnswers, now = new Date()): boolean {
  if (deadlineUrgency(o, now).urgency === "closed") return false;
  if (a.grade && !o.gradeLevels.some((g) => gradeLevelsFor[a.grade!].includes(g))) return false;
  if (a.where && !isApplicable(o.region, a.where)) return false;
  if (a.cost === "free" && isPaid(o)) return false;
  return true;
}

export function scoreOpportunity(o: Opportunity, a: RoadmapAnswers): ScoredOpportunity {
  const reasons: string[] = [];
  let score = 0;
  const t = text(o);

  const interestHits = a.interests
    .map((id) => interestById.get(id))
    .filter((d): d is InterestDef => !!d)
    .filter((d) => d.keywords.some((kw) => hasWord(t, kw)) || (d.stem && o.stem));
  if (interestHits.length) {
    score += 4 + Math.min(2, interestHits.length - 1) * 2;
    reasons.push(`Fits your interest in ${interestHits[0].label.toLowerCase()}`);
  }

  const goalHit = a.goals
    .map((id) => goalById.get(id))
    .find((g) => g?.categories.includes(o.category));
  if (goalHit) {
    score += 4;
    reasons.push(`You asked for ${goalHit.label.toLowerCase()}`);
  }

  const style = a.style ? styleById.get(a.style) : undefined;
  if (style && style.keywords.some((kw) => hasWord(t, kw))) {
    score += 2;
    reasons.push(`Lets you ${style.label.toLowerCase()}`);
  }

  if (a.grade && o.gradeLevels.some((g) => gradeLevelsFor[a.grade!].includes(g))) {
    score += 1;
    reasons.push(
      `Open to ${gradeOptions.find((g) => g.id === a.grade)!.label.toLowerCase()} students`,
    );
  }

  if (a.time && a.time !== "any" && TIME_PATTERNS[a.time].test(o.timeCommitment)) {
    score += 2;
    reasons.push(`Takes ${timeOptions.find((x) => x.id === a.time)!.label.toLowerCase()}`);
  }

  if (a.cost === "free" && !isPaid(o)) {
    score += 1;
    reasons.push("Free to take part");
  }
  if (o.compensated && a.goals.includes("money")) score += 1;
  if (o.verified) score += 1;

  return { opportunity: o, score, reasons };
}

function rank(list: Opportunity[], a: RoadmapAnswers): ScoredOpportunity[] {
  const key = answerKey(a);
  return list
    .map((o) => ({ s: scoreOpportunity(o, a), tie: hash(`${key}:${o.id}`) }))
    .sort((x, y) => y.s.score - x.s.score || x.tie - y.tie)
    .map((x) => x.s);
}

/* ------------------------------------------------------------------ */
/*  Organization scoring                                               */
/* ------------------------------------------------------------------ */

export interface ScoredPartner {
  partner: Partner;
  score: number;
  reasons: string[];
}

export function scorePartner(p: Partner, a: RoadmapAnswers): ScoredPartner {
  const t = partnerText(p);
  const reasons: string[] = [];
  let score = 0;
  const hits = a.interests
    .map((id) => interestById.get(id))
    .filter((d): d is InterestDef => !!d && d.keywords.some((kw) => hasWord(t, kw)));
  if (hits.length) {
    score += 4 + (hits.length - 1) * 2;
    reasons.push(`Works on ${hits[0].label.toLowerCase()}`);
  }
  const style = a.style ? styleById.get(a.style) : undefined;
  if (style && style.keywords.some((kw) => hasWord(t, kw))) {
    score += 2;
    reasons.push(`A place to ${style.label.toLowerCase()}`);
  }
  if (a.goals.includes("hours") && /volunteer/i.test(p.opportunityType)) {
    score += 2;
    reasons.push("Counts toward volunteer hours");
  }
  if (a.goals.includes("experience") && /intern/i.test(p.opportunityType)) {
    score += 2;
    reasons.push("Offers internship roles");
  }
  const bc = a.where === "bc";
  if (bc && p.region === "BC/Canada") {
    score += 3;
    reasons.push(`Based in ${p.location}`);
  }
  if (!bc && p.region === "International") score += 1;
  if (!reasons.length) reasons.push(`Student-run, open to new members`);
  return { partner: p, score, reasons };
}

/* ------------------------------------------------------------------ */
/*  The roadmap                                                        */
/* ------------------------------------------------------------------ */

export type PickKind = "online" | "local";

export interface OpportunityPick extends ScoredOpportunity {
  kind: PickKind;
}

export interface Roadmap {
  online: OpportunityPick | null;
  organization: ScoredPartner | null;
  local: OpportunityPick | null;
  profile: Profile | null;
  /** How many opportunities passed the hard filters. */
  eligibleCount: number;
}

function toQuizAnswers(a: RoadmapAnswers): QuizAnswers {
  const fields = [...new Set(a.interests.flatMap((id) => interestById.get(id)?.fields ?? []))];
  const build = a.style ? (styleById.get(a.style)?.build ?? null) : null;
  return { fields, schools: [], build };
}

export function pickProfile(a: RoadmapAnswers): Profile | null {
  if (!profiles.length) return null;
  const q = toQuizAnswers(a);
  const key = answerKey(a);
  return [...profiles]
    .map((p) => ({ p, s: scoreProfile(p, q), tie: hash(`${key}:${p.id}`) }))
    .sort((x, y) => y.s - x.s || x.tie - y.tie)[0].p;
}

export function buildRoadmap(a: RoadmapAnswers, now = new Date()): Roadmap {
  const eligible = opportunities.filter((o) => isEligible(o, a, now));

  const onlinePool = rank(eligible.filter(isOnline), a);
  const online = onlinePool[0] ? { ...onlinePool[0], kind: "online" as const } : null;

  let local: OpportunityPick | null = null;
  if (a.format === "online") {
    // Online only: the third pick is a second online one, never a local one.
    const next = onlinePool.find((s) => s.opportunity.id !== online?.opportunity.id);
    local = next ? { ...next, kind: "online" } : null;
  } else {
    const localPool = rank(
      eligible.filter((o) => isLocal(o, a) && !isOnline(o)),
      a,
    );
    // Nothing just for their province? Fall back to Canada-wide, in person.
    const fallback = rank(
      eligible.filter((o) => !isOnline(o) && o.id !== online?.opportunity.id),
      a,
    );
    const best = localPool[0] ?? fallback[0];
    if (best) {
      const reasons = localPool[0]
        ? [
            `Near you in ${a.place ?? (a.where && a.where !== "outside" && a.where !== "all" ? whereLabel(a.where) : "your area")}`,
            ...best.reasons,
          ]
        : best.reasons;
      local = { ...best, reasons, kind: "local" };
    }
  }

  const key = answerKey(a);
  const organization =
    partners
      .map((p) => ({ s: scorePartner(p, a), tie: hash(`${key}:${p.name}`) }))
      .sort((x, y) => y.s.score - x.s.score || x.tie - y.tie)[0]?.s ?? null;

  return {
    online,
    organization,
    local,
    profile: pickProfile(a),
    eligibleCount: eligible.length,
  };
}

/** Has every question been answered? */
export function isComplete(a: RoadmapAnswers): boolean {
  return (
    a.interests.length > 0 &&
    a.goals.length > 0 &&
    !!a.style &&
    !!a.grade &&
    !!a.where &&
    !!a.format &&
    !!a.time &&
    !!a.cost
  );
}

export const ROADMAP_STORAGE_KEY = "tob_roadmap";
