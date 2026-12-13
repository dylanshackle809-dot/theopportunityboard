import {
  createFileRoute,
  Link,
  stripSearchParams,
  type SearchSchemaInput,
} from "@tanstack/react-router";
import { pageMeta } from "@/lib/site";
import { SiteHeader } from "@/components/SiteHeader";
import { buttonClass } from "@/components/Button";
import { useMemo, useState } from "react";
import {
  Briefcase,
  Check,
  ChevronDown,
  Code,
  Compass,
  FlaskConical,
  GraduationCap,
  HeartHandshake,
  Palette,
  Rocket,
  Scale,
  Search,
  Sigma,
  SlidersHorizontal,
  Stethoscope,
  Trophy,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import {
  profiles,
  majorGroupOptions,
  majorGroupFor,
  themeLabels,
  type MajorGroupId,
  type Profile,
  type ThemeId,
} from "@/lib/profiles";
import { schoolById, schoolSections } from "@/lib/schools";
import { SchoolCrest, ProfileCard } from "@/components/ProfilesShell";
import { SiteFooter } from "@/components/SiteFooter";
import { Reveal } from "@/components/Reveal";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetClose,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type ProfilesSearch = {
  schools: string; // csv of School.id, e.g. "ubc,waterloo"
  major: string; // csv of slugify(major)
  theme: string; // csv of ThemeId
  q: string;
  sort: string; // "featured" | "name" | "gradYear"
  view: string; // "profiles" | "partners"
};

export const Route = createFileRoute("/profiles")({
  // SearchSchemaInput makes `search` optional on <Link to="/profiles"> —
  // defaults fill in, unlike the home route's all-params-required schema.
  validateSearch: (search: Record<string, unknown> & SearchSchemaInput): ProfilesSearch => ({
    schools: (search.schools as string) || "",
    major: (search.major as string) || "",
    theme: (search.theme as string) || "",
    q: (search.q as string) || "",
    sort: (search.sort as string) || "featured",
    view: search.view === "partners" ? "partners" : "profiles",
  }),
  search: {
    // keep URLs clean: default-valued params never appear in the address bar
    middlewares: [
      stripSearchParams({
        schools: "",
        major: "",
        theme: "",
        q: "",
        sort: "featured",
        view: "profiles",
      }),
    ],
  },
  head: () => ({
    meta: pageMeta({
      title: "Student profiles",
      description:
        "Real extracurriculars, awards and outcomes from admitted students. Filter by school, major and activity type.",
    }),
  }),
  component: ProfilesPage,
  // Dormant today (data is static + SSR, there is no real loading moment) —
  // activates automatically if profiles ever move behind an async loader.
  // Do not "fix" this with artificial delays.
  pendingComponent: ProfilesPending,
});

const hasUsAcceptance = (p: Profile) =>
  p.acceptedSchoolIds.some((id) => schoolById[id]?.country === "US");

/** Profiles shown before "Show all". */
const PREVIEW = 12;

const PROFILE_SORT_LABELS: Record<string, string> = {
  featured: "Featured",
  name: "Name A–Z",
  gradYear: "Newest grads",
};

/* csv helpers for multi-select params — ids are slugs, no comma risk */
const csv = (s: string) => s.split(",").filter(Boolean);
const toggleCsv = (s: string, v: string) => {
  const set = new Set(csv(s));
  if (set.has(v)) set.delete(v);
  else set.add(v);
  return [...set].join(",");
};

function ProfileCardSkeleton() {
  return (
    <div className="pf-card" aria-hidden="true">
      <span
        className="pf-skel"
        style={{ width: 60, height: 60, borderRadius: "50%", flexShrink: 0 }}
      />
      <span className="pf-card-body" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="pf-skel" style={{ width: "38%", height: 15 }} />
        <span className="pf-skel" style={{ width: "26%", height: 12 }} />
        <span className="pf-skel" style={{ width: "62%", height: 12 }} />
      </span>
      <span
        className="pf-skel"
        style={{ width: 96, height: 30, borderRadius: 999, flexShrink: 0 }}
      />
    </div>
  );
}

function ProfilesPending() {
  return (
    <div>
      <SiteHeader />
      <main className="pf-page">
        <div className="pf-list">
          <ProfileCardSkeleton />
          <ProfileCardSkeleton />
          <ProfileCardSkeleton />
        </div>
      </main>
    </div>
  );
}

/** Icons per broad major group; GraduationCap for anything unmapped. */
const majorGroupIcons: Record<MajorGroupId, LucideIcon> = {
  business: Briefcase,
  "cs-tech": Code,
  engineering: Wrench,
  "math-physical": Sigma,
  "life-sciences": Stethoscope,
  "social-sciences": Users,
  "humanities-law": Scale,
  "arts-design": Palette,
  other: Compass,
};

const themeIcons: Record<ThemeId, LucideIcon> = {
  stem: FlaskConical,
  leadership: Users,
  service: HeartHandshake,
  arts: Palette,
  athletics: Trophy,
  entrepreneurship: Rocket,
};

/** Tabbed checkbox filters — rendered in the desktop sidebar AND the mobile sheet. */
function FilterPanel({
  search,
  onToggle,
  onClearSchools,
}: {
  search: ProfilesSearch;
  onToggle: (facet: "schools" | "major" | "theme", value: string) => void;
  onClearSchools: () => void;
}) {
  const selectedSchools = csv(search.schools);
  return (
    <Tabs defaultValue="schools">
      <TabsList className="pf-tabs">
        <TabsTrigger className="pf-tab" value="schools">
          Schools
        </TabsTrigger>
        <TabsTrigger className="pf-tab" value="major">
          Major
        </TabsTrigger>
        <TabsTrigger className="pf-tab" value="theme">
          Theme
        </TabsTrigger>
      </TabsList>
      <TabsContent value="schools">
        <div className="pf-school-bar">
          <span>{selectedSchools.length} active</span>
          {selectedSchools.length > 0 && (
            <button type="button" className="pf-reset" onClick={onClearSchools}>
              Clear
            </button>
          )}
        </div>
        {schoolSections.map((group) => {
          if (group.schools.length === 0) return null;
          return (
            <div key={group.label}>
              <h3 className="pf-school-group-h">{group.label}</h3>
              <div className="pf-school-grid">
                {group.schools.map((s) => {
                  const on = selectedSchools.includes(s.id);
                  return (
                    <label
                      key={s.id}
                      className={`pf-school-tile ${on ? "pf-school-tile--on" : ""}`}
                      title={s.name}
                    >
                      <input
                        type="checkbox"
                        checked={on}
                        aria-label={s.name}
                        onChange={() => onToggle("schools", s.id)}
                      />
                      <SchoolCrest id={s.id} large />
                      <span className="pf-school-tile-check" aria-hidden="true">
                        <Check size={11} strokeWidth={3} />
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </TabsContent>
      <TabsContent value="major">
        <div className="pf-q-grid pf-filter-cards">
          {majorGroupOptions.map((m) => {
            const Icon = majorGroupIcons[m.value] ?? GraduationCap;
            const on = csv(search.major).includes(m.value);
            return (
              <label key={m.value} className={`pf-q-opt ${on ? "pf-q-opt--on" : ""}`}>
                <input type="checkbox" checked={on} onChange={() => onToggle("major", m.value)} />
                <span className="pf-q-opt-icon">
                  <Icon size={18} strokeWidth={2} />
                </span>
                {m.label}
                <span className="pf-q-opt-check" aria-hidden="true">
                  <Check size={12} strokeWidth={3} />
                </span>
              </label>
            );
          })}
        </div>
      </TabsContent>
      <TabsContent value="theme">
        <div className="pf-q-grid pf-filter-cards">
          {(Object.keys(themeLabels) as ThemeId[]).map((t) => {
            const Icon = themeIcons[t];
            const on = csv(search.theme).includes(t);
            return (
              <label key={t} className={`pf-q-opt ${on ? "pf-q-opt--on" : ""}`}>
                <input type="checkbox" checked={on} onChange={() => onToggle("theme", t)} />
                <span className="pf-q-opt-icon">
                  <Icon size={18} strokeWidth={2} />
                </span>
                {themeLabels[t]}
                <span className="pf-q-opt-check" aria-hidden="true">
                  <Check size={12} strokeWidth={3} />
                </span>
              </label>
            );
          })}
        </div>
      </TabsContent>
    </Tabs>
  );
}

function ProfilesPage() {
  const navigate = Route.useNavigate();
  const search = Route.useSearch();
  const { schools: schoolsParam, major, theme, q, sort } = search;
  const [sheetOpen, setSheetOpen] = useState(false);
  // One profile row open at a time keeps the list short.
  const [openId, setOpenId] = useState<string | null>(null);
  // The list starts at PREVIEW rows; "Show all" holds only for the filters
  // it was pressed under, so changing a filter collapses it again.
  const filterKey = [schoolsParam, major, theme, q, sort].join("|");
  const [allFor, setAllFor] = useState<string | null>(null);
  const showAll = allFor === filterKey;

  const set = (patch: Partial<ProfilesSearch>) =>
    navigate({ search: (s) => ({ ...s, ...patch }), replace: true, resetScroll: false });
  const onToggle = (facet: "schools" | "major" | "theme", value: string) =>
    set({ [facet]: toggleCsv(search[facet], value) });
  const reset = () => set({ schools: "", major: "", theme: "", q: "" });

  const activeFacets = csv(schoolsParam).length + csv(major).length + csv(theme).length;
  const anyFilter = activeFacets > 0 || q !== "";

  const shown = useMemo(() => {
    const schoolIds = csv(schoolsParam);
    const majors = csv(major);
    const themes = csv(theme);
    const query = q.trim().toLowerCase();

    const list = profiles.filter((p) => {
      if (
        schoolIds.length &&
        !schoolIds.some((id) => p.acceptedSchoolIds.includes(id) || p.attendingSchoolId === id)
      )
        return false;
      if (majors.length && !majors.includes(majorGroupFor(p.major))) return false;
      if (themes.length && !p.themes.some((t) => themes.includes(t))) return false;
      if (query) {
        const hay = [
          p.name,
          p.major,
          ...p.extracurriculars.flatMap((e) => [e.role, e.org]),
          ...p.awards,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    switch (sort) {
      case "name":
        return [...list].sort((a, b) => a.name.localeCompare(b.name));
      case "gradYear":
        return [...list].sort((a, b) => (b.gradYear ?? 0) - (a.gradYear ?? 0));
      default: // featured — verified first, then US acceptances, then name
        return [...list].sort(
          (a, b) =>
            (b.verified ? 1 : 0) - (a.verified ? 1 : 0) ||
            (hasUsAcceptance(b) ? 1 : 0) - (hasUsAcceptance(a) ? 1 : 0) ||
            a.name.localeCompare(b.name),
        );
    }
  }, [schoolsParam, major, theme, q, sort]);

  return (
    <div>
      <SiteHeader />

      <main className="pf-page">
        <>
          <div className="pf-head">
            <h1 className="pf-h1">Student Profiles</h1>
            <p className="pf-sub">
              What admitted students actually did: their extracurriculars, awards and acceptances,
              and where they got in.
            </p>
            <Link className={buttonClass("primary", "md")} to="/start">
              Build my board
            </Link>
          </div>

          <div className="pf-layout">
            <aside className="pf-sidebar" aria-label="Profile filters">
              <div className="pf-side-head">
                <span className="pf-side-title">Filters</span>
                {anyFilter && (
                  <button type="button" className="pf-reset" onClick={reset}>
                    Reset
                  </button>
                )}
              </div>
              <FilterPanel
                search={search}
                onToggle={onToggle}
                onClearSchools={() => set({ schools: "" })}
              />
            </aside>

            <section aria-label="Profiles">
              <div className="pf-toolbar">
                <div className="pf-search">
                  <Search size={15} strokeWidth={2} />
                  <input
                    type="search"
                    placeholder="Search names, roles, awards…"
                    value={q}
                    onChange={(e) => set({ q: e.target.value })}
                    aria-label="Search profiles"
                  />
                </div>
                <Select value={sort} onValueChange={(v) => set({ sort: v })}>
                  <SelectTrigger className="ss-sort-trigger" aria-label="Sort profiles">
                    <SelectValue>{PROFILE_SORT_LABELS[sort] ?? "Featured"}</SelectValue>
                  </SelectTrigger>
                  <SelectContent className="ss-sort-menu" align="end">
                    <SelectItem className="ss-sort-item" value="featured">
                      Featured
                    </SelectItem>
                    <SelectItem className="ss-sort-item" value="name">
                      Name A–Z
                    </SelectItem>
                    <SelectItem className="ss-sort-item" value="gradYear">
                      Newest grads
                    </SelectItem>
                  </SelectContent>
                </Select>
                <button type="button" className="pf-filter-btn" onClick={() => setSheetOpen(true)}>
                  <SlidersHorizontal size={15} strokeWidth={2} />
                  Filters{activeFacets > 0 ? ` (${activeFacets})` : ""}
                </button>
              </div>

              <p className="pf-count">
                {shown.length} {shown.length === 1 ? "profile" : "profiles"}
              </p>

              {shown.length === 0 ? (
                <div className="pf-empty">
                  <h3>No profiles match your filters</h3>
                  <p>Try removing a school, major or theme, or clear everything and start over.</p>
                  <button type="button" className="pf-empty-btn" onClick={reset}>
                    Reset filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="pf-list" id="pf-list">
                    {(showAll ? shown : shown.slice(0, PREVIEW)).map((p, i) => (
                      <Reveal key={p.id} delay={Math.min(i, 4) * 70}>
                        <ProfileCard
                          p={p}
                          open={openId === p.id}
                          onToggle={() => setOpenId((cur) => (cur === p.id ? null : p.id))}
                        />
                      </Reveal>
                    ))}
                  </div>
                  {shown.length > PREVIEW && (
                    <button
                      type="button"
                      className="pf-more-btn"
                      aria-expanded={showAll}
                      aria-controls="pf-list"
                      onClick={() => {
                        if (showAll) {
                          setAllFor(null);
                          document
                            .getElementById("pf-list")
                            ?.scrollIntoView({ behavior: "smooth", block: "start" });
                        } else setAllFor(filterKey);
                      }}
                    >
                      {showAll ? "Show fewer" : `Show all ${shown.length} profiles`}
                      <ChevronDown size={17} aria-hidden="true" />
                    </button>
                  )}
                </>
              )}
            </section>
          </div>

          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetContent side="bottom" className="pf-sheet">
              <SheetTitle className="pf-sheet-title">Filters</SheetTitle>
              <SheetDescription className="pf-sheet-desc">
                Narrow profiles by school, major, or theme.
              </SheetDescription>
              <div className="pf-sheet-panel">
                <FilterPanel
                  search={search}
                  onToggle={onToggle}
                  onClearSchools={() => set({ schools: "" })}
                />
              </div>
              <div className="pf-sheet-actions">
                {anyFilter && (
                  <button type="button" className="pf-reset" onClick={reset}>
                    Reset
                  </button>
                )}
                <SheetClose className="pf-sheet-show">
                  Show {shown.length} {shown.length === 1 ? "profile" : "profiles"}
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </>
      </main>

      <SiteFooter />
    </div>
  );
}
