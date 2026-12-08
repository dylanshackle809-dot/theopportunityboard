/**
 * Applicability helper for the "Where are you?" filter: given a student's
 * location, decide which opportunities they can actually apply to based on
 * each entry's `region` codes (see RegionCode in opportunities.ts).
 */
import type { RegionCode } from "./opportunities";

export const PROVINCES: { value: string; code: RegionCode; label: string }[] = [
  { value: "bc", code: "BC", label: "British Columbia" },
  { value: "ab", code: "AB", label: "Alberta" },
  { value: "sk", code: "SK", label: "Saskatchewan" },
  { value: "mb", code: "MB", label: "Manitoba" },
  { value: "on", code: "ON", label: "Ontario" },
  { value: "qc", code: "QC", label: "Quebec" },
  { value: "nb", code: "NB", label: "New Brunswick" },
  { value: "ns", code: "NS", label: "Nova Scotia" },
  { value: "pe", code: "PE", label: "Prince Edward Island" },
  { value: "nl", code: "NL", label: "Newfoundland and Labrador" },
  { value: "yt", code: "YT", label: "Yukon" },
  { value: "nt", code: "NT", label: "Northwest Territories" },
  { value: "nu", code: "NU", label: "Nunavut" },
];

/** Parts of the world outside Canada that a student's city can fall in. */
export const AREAS: { value: string; code: RegionCode; label: string }[] = [
  { value: "usa", code: "USA", label: "the United States" },
  { value: "europe", code: "Europe", label: "Europe" },
  { value: "asia", code: "Asia", label: "Asia and the Middle East" },
  { value: "oceania", code: "Oceania", label: "Australia and New Zealand" },
  { value: "africa", code: "Africa", label: "Africa" },
  { value: "latam", code: "LatinAmerica", label: "Latin America" },
];

/** "all" | "outside" | a province value from PROVINCES | an area value from AREAS. */
export type WhereValue = string;

const provinceByValue = new Map(PROVINCES.map((p) => [p.value, p]));
const areaByValue = new Map(AREAS.map((a) => [a.value, a]));

export const isWhereValue = (v: string): boolean =>
  v === "all" || v === "outside" || provinceByValue.has(v) || areaByValue.has(v);

export const whereLabel = (where: WhereValue): string =>
  where === "all"
    ? "Anywhere"
    : where === "outside"
      ? "outside Canada"
      : (provinceByValue.get(where)?.label ?? areaByValue.get(where)?.label ?? "Anywhere");

const countries = (list: string) => new Set(list.split(" "));
const COUNTRY_AREA: [Set<string>, string][] = [
  [countries("US"), "usa"],
  [
    countries(
      "AL AD AT BY BE BA BG HR CY CZ DK EE FI FR DE GR HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH UA GB VA",
    ),
    "europe",
  ],
  [
    countries(
      "AF AM AZ BH BD BT BN KH CN GE HK IN ID IR IQ IL JP JO KZ KW KG LA LB MO MY MV MN MM NP KP OM PK PS PH QA SA SG KR LK SY TW TJ TH TL TR TM AE UZ VN YE",
    ),
    "asia",
  ],
  [countries("AU NZ FJ PG WS TO VU SB KI FM MH NR PW TV"), "oceania"],
  [
    countries(
      "DZ AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MU MA MZ NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW",
    ),
    "africa",
  ],
  [
    countries(
      "AR BZ BO BR CL CO CR CU DO EC SV GT GY HT HN JM MX NI PA PY PE SR TT UY VE PR BS BB",
    ),
    "latam",
  ],
];

/**
 * The "where" value for a city, from its ISO country code and region code
 * (e.g. "CA" + "BC" → "bc", "US" → "usa", "FR" → "europe").
 */
export function whereForPlace(country: string, region = ""): WhereValue {
  const cc = country.toUpperCase();
  if (cc === "CA") {
    return PROVINCES.find((p) => p.code === region.toUpperCase())?.value ?? "all";
  }
  return COUNTRY_AREA.find(([set]) => set.has(cc))?.[1] ?? "outside";
}

/**
 * Can a student in `where` apply to an opportunity with these region codes?
 * Province pick → their province + Canada-wide + Remote + International
 * (other-province-only, USA-only and Europe-only entries are hidden).
 * Area pick (US, Europe, …) → that area + Remote + International.
 * "outside" → everything not limited to Canada (Canada-side entries hidden).
 */
const OUTSIDE_CANADA = new Set<RegionCode>([
  "Remote",
  "International",
  "USA",
  "Europe",
  "Asia",
  "Oceania",
  "Africa",
  "LatinAmerica",
]);

export function isApplicable(region: RegionCode[], where: WhereValue): boolean {
  if (where === "all") return true;
  if (where === "outside") return region.some((c) => OUTSIDE_CANADA.has(c));
  const area = areaByValue.get(where);
  if (area) return region.some((c) => c === area.code || c === "Remote" || c === "International");
  const province = provinceByValue.get(where);
  if (!province) return true;
  return region.some(
    (c) => c === province.code || c === "Canada" || c === "Remote" || c === "International",
  );
}

/** Short label for a listing's region codes, for cards and fact grids. */
const REGION_LABEL: Partial<Record<RegionCode, string>> = {
  Canada: "Canada-wide",
  Remote: "Online",
  International: "International",
  USA: "USA",
  Europe: "Europe",
  Asia: "Asia",
  Oceania: "Australia & NZ",
  Africa: "Africa",
  LatinAmerica: "Latin America",
};

export const regionLabel = (region: RegionCode[]) =>
  region.length > 2
    ? `${region.length} regions`
    : region.map((c) => REGION_LABEL[c] ?? c).join(", ");
