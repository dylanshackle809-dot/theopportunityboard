/**
 * Profile scoring for the /start roadmap quiz (it grew out of the old
 * "Find your match" quiz) — pure data + functions, no React. Reads profiles;
 * never mutates them. Deterministic: same answers, same score.
 * Relative imports on purpose — lets `bun -e` run the assert battery directly.
 */
import { slugify, type Profile, type ThemeId } from "./profiles";

export interface FieldOption {
  id: string;
  label: string;
  majorSlugs: string[]; // matched against slugify(p.major)
  themes: ThemeId[];
}

export const fieldOptions: FieldOption[] = [
  {
    id: "computer-science",
    label: "Computer Science",
    majorSlugs: [
      "computer-science",
      "electrical-computer-engineering-computer-science",
      "electrical-engineering-and-computer-science",
    ],
    themes: ["stem"],
  },
  { id: "engineering", label: "Engineering", majorSlugs: ["engineering"], themes: ["stem"] },
  {
    id: "mathematics",
    label: "Mathematics",
    majorSlugs: ["mathematics", "mathematics-and-finance"],
    themes: ["stem"],
  },
  { id: "physics", label: "Physics", majorSlugs: ["physics"], themes: ["stem"] },
  {
    id: "biology",
    label: "Biology & Life Sciences",
    majorSlugs: ["biology", "life-sciences"],
    themes: ["stem"],
  },
  {
    id: "pre-med",
    label: "Pre-Med & Health",
    majorSlugs: ["pre-med", "pre-medicine"],
    themes: ["stem", "service"],
  },
  {
    id: "environmental-science",
    label: "Environmental Science",
    majorSlugs: ["environmental-science"],
    themes: ["stem", "service"],
  },
  { id: "psychology", label: "Psychology", majorSlugs: ["psychology"], themes: ["service"] },
  {
    id: "economics",
    label: "Economics",
    majorSlugs: ["economics"],
    themes: ["leadership", "entrepreneurship"],
  },
  {
    id: "business",
    label: "Business",
    majorSlugs: ["business"],
    themes: ["entrepreneurship", "leadership"],
  },
  { id: "law", label: "Law", majorSlugs: ["law"], themes: ["leadership"] },
  {
    id: "political-science",
    label: "Political Science",
    majorSlugs: ["political-science", "government"],
    themes: ["leadership"],
  },
  {
    id: "public-policy",
    label: "Public Policy",
    majorSlugs: ["public-policy"],
    themes: ["leadership", "service"],
  },
  {
    id: "linguistics",
    label: "Linguistics & Languages",
    majorSlugs: ["linguistics"],
    themes: ["arts"],
  },
];

export type BuildId =
  | "startup"
  | "research"
  | "app"
  | "healthcare"
  | "teaching"
  | "publication"
  | "art"
  | "advocacy";

export interface BuildOption {
  id: BuildId;
  label: string;
  themes: ThemeId[];
}

export const buildOptions: BuildOption[] = [
  { id: "startup", label: "A startup or venture", themes: ["entrepreneurship"] },
  { id: "research", label: "Original research", themes: ["stem"] },
  { id: "app", label: "An app or tech tool", themes: ["stem", "entrepreneurship"] },
  { id: "healthcare", label: "Something in healthcare", themes: ["stem", "service"] },
  { id: "teaching", label: "Teaching & mentoring", themes: ["service", "leadership"] },
  { id: "publication", label: "A publication or zine", themes: ["arts"] },
  { id: "art", label: "Art, music & film", themes: ["arts"] },
  { id: "advocacy", label: "Advocacy & policy", themes: ["leadership", "service"] },
];

export interface QuizAnswers {
  fields: string[]; // FieldOption.id[], in pick order
  schools: string[]; // School.id[], in pick order
  build: BuildId | null;
}

const fieldById = Object.fromEntries(fieldOptions.map((f) => [f.id, f]));
const buildById = Object.fromEntries(buildOptions.map((b) => [b.id, b]));

const chosenFields = (a: QuizAnswers) => a.fields.map((id) => fieldById[id]).filter(Boolean);
const chosenMajorSlugs = (a: QuizAnswers) => new Set(chosenFields(a).flatMap((f) => f.majorSlugs));
const chosenFieldThemes = (a: QuizAnswers) => new Set(chosenFields(a).flatMap((f) => f.themes));
const buildThemes = (a: QuizAnswers): ThemeId[] =>
  a.build ? (buildById[a.build]?.themes ?? []) : [];

/* Weights: fields highest (major 4 + up to 2 theme), schools medium (2 each, cap 2), build light (cap 2). */
export function scoreProfile(p: Profile, a: QuizAnswers): number {
  const majorHit = chosenMajorSlugs(a).has(slugify(p.major)) ? 4 : 0;
  const fieldThemeHits = [...chosenFieldThemes(a)].filter((t) => p.themes.includes(t)).length;
  const schoolHits = a.schools.filter((s) => p.acceptedSchoolIds.includes(s)).length;
  const buildHits = buildThemes(a).filter((t) => p.themes.includes(t)).length;
  return (
    majorHit + Math.min(2, fieldThemeHits) + Math.min(2, schoolHits) * 2 + Math.min(2, buildHits)
  );
}
