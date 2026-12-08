import { createFileRoute, stripSearchParams, type SearchSchemaInput } from "@tanstack/react-router";
import { pageMeta } from "@/lib/site";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  List,
  Globe2,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { opportunities, categories, type Opportunity } from "@/lib/opportunities";
import { PROVINCES, isApplicable, isWhereValue, whereLabel } from "@/lib/regions";
import { deadlineUrgency, type DeadlineUrgency } from "@/lib/dates";
import { useSavedOpportunities } from "@/hooks/useSavedOpportunities";
import { OppCard } from "@/components/OppCard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { buttonClass } from "@/components/Button";
import { Mascot } from "@/components/Mascot";
import { Globe } from "@/components/globe/Globe";
import type { GlobePin } from "@/components/globe/types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const OPP_SORT_LABELS: Record<string, string> = {
  deadline: "Deadline (soonest)",
  closing: "Closing soon",
  newest: "Newest added",
  amount: "Award amount",
  difficulty: "Difficulty (easiest)",
};

const defaultSearch = {
  category: "all",
  difficulty: "all",
  grade: "all",
  where: "all",
  q: "",
  sort: "deadline",
};

export const Route = createFileRoute("/opportunities")({
  // SearchSchemaInput makes `search` optional on <Link to="/opportunities"> —
  // defaults fill in, and stripSearchParams keeps them out of the URL.
  validateSearch: (search: Record<string, unknown> & SearchSchemaInput) => ({
    category: (search.category as string) || "all",
    difficulty: (search.difficulty as string) || "all",
    // Old bookmarks may carry grade=CEGEP/University — fall back to "all".
    grade: isGradeFilter((search.grade as string) || "") ? (search.grade as string) : "all",
    where: isWhereValue((search.where as string) || "") ? (search.where as string) : "all",
    q: (search.q as string) || "",
    sort: (search.sort as string) || "deadline",
  }),
  search: {
    middlewares: [stripSearchParams(defaultSearch)],
  },
  head: () => ({
    meta: pageMeta({
      title: "Opportunities",
      description:
        "Browse scholarships, competitions, summer programs, internships, volunteering and grants for high school students. Filter by grade, location and deadline.",
    }),
  }),
  component: OpportunitiesPage,
});

type DiffFilter = "all" | "Easy" | "Moderate" | "Competitive";
// This is a high-school directory — CEGEP/University were dropped as
// filter options. The data still carries those values on some entries; they
// stay reachable under "All".
const GRADE_FILTERS = ["all", "Grades 9–10", "Grades 11–12"] as const;
type GradeFilter = (typeof GRADE_FILTERS)[number];

function isGradeFilter(v: string): v is GradeFilter {
  return (GRADE_FILTERS as readonly string[]).includes(v);
}

// ponytail: `amount` is free-form text ("$100,000 over 4 years", "Volunteer",
// "Up to $5,000"), so award sort is a best-effort parse of the first dollar
// figure — anything without a $ number sorts last. Fine for a sort option.
function parseAmount(s: string): number {
  const m = s.replace(/,/g, "").match(/\$\s*([\d.]+)/);
  return m ? Number(m[1]) : -Infinity;
}

const difficultyRank: Record<string, number> = { Easy: 0, Moderate: 1, Competitive: 2 };

// Closing-soon sort: real soonest dates first, then dated Open, then Rolling
// (incl. passed estimates — no stale dates in the urgent group), Closed last.
const urgencyRank: Record<DeadlineUrgency, number> = { soon: 0, open: 1, rolling: 2, closed: 3 };

function sortOpportunities(
  list: Opportunity[],
  sort: string,
  urgencyOf?: Map<number, DeadlineUrgency>,
): Opportunity[] {
  const r = [...list];
  switch (sort) {
    case "newest": // higher ids are the newer batch (the isNew entries)
      return r.sort((a, b) => b.id - a.id);
    case "amount":
      return r.sort((a, b) => parseAmount(b.amount) - parseAmount(a.amount));
    case "difficulty": // easiest first
      return r.sort(
        (a, b) => (difficultyRank[a.difficulty] ?? 99) - (difficultyRank[b.difficulty] ?? 99),
      );
    case "closing": {
      const rank = (o: Opportunity) =>
        urgencyRank[urgencyOf?.get(o.id) ?? deadlineUrgency(o).urgency];
      return r.sort((a, b) => rank(a) - rank(b) || byDeadline(a, b));
    }
    case "deadline":
    default:
      return r.sort(byDeadline);
  }
}

// deadlineSort is always YYYY-MM-DD, so comparing the strings orders by date
// without building two Date objects per comparison.
const byDeadline = (a: Opportunity, b: Opportunity) =>
  a.deadlineSort < b.deadlineSort ? -1 : a.deadlineSort > b.deadlineSort ? 1 : 0;

// The text the search box matches against, lowercased once instead of on
// every keystroke for every listing.
const searchText = new Map(
  opportunities.map((o) => [
    o.id,
    (o.name + " " + o.description + " " + o.eligibility + " " + o.category).toLowerCase(),
  ]),
);

const PAGE_SIZE = 24;

const DIFFICULTIES: DiffFilter[] = ["all", "Easy", "Moderate", "Competitive"];

function OpportunitiesPage() {
  const navigate = Route.useNavigate();
  const { category, difficulty, grade, where, q: search, sort } = Route.useSearch();

  const set = (patch: Partial<typeof defaultSearch>) =>
    navigate({ search: (s) => ({ ...s, ...patch }), replace: true, resetScroll: false });

  const [page, setPage] = useState(1);
  const [savedOnly, setSavedOnly] = useState(false);
  const [openOnly, setOpenOnly] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [view, setView] = useState<"list" | "map">("list");
  const { savedSet, count: savedCount } = useSavedOpportunities();

  // Filters that live in the sheet (category has its own row of chips).
  const sheetFilterCount =
    (difficulty !== "all" ? 1 : 0) +
    (grade !== "all" ? 1 : 0) +
    (where !== "all" ? 1 : 0) +
    (savedOnly ? 1 : 0) +
    (openOnly ? 1 : 0);
  const anyFilter = sheetFilterCount > 0 || category !== "all" || search !== "";

  // "Now" frozen per page load, so urgency can't flicker while filtering.
  const urgencyById = useMemo(
    () => new Map(opportunities.map((o) => [o.id, deadlineUrgency(o).urgency])),
    [],
  );

  useEffect(() => {
    setPage(1);
  }, [search, category, difficulty, grade, where, savedOnly, openOnly, sort]);

  // Everything except "where", so the map can count per province.
  const beforeWhere = useMemo(() => {
    const q = search.trim().toLowerCase();
    return opportunities
      .filter((o) => (savedOnly ? savedSet.has(o.id) : true))
      .filter((o) => (openOnly ? urgencyById.get(o.id) !== "closed" : true))
      .filter((o) => (category === "all" ? true : o.category === category))
      .filter((o) => (difficulty === "all" ? true : o.difficulty === difficulty))
      .filter((o) => (grade === "all" ? true : o.gradeLevels.includes(grade)))
      .filter((o) => (!q ? true : searchText.get(o.id)!.includes(q)));
  }, [search, category, difficulty, grade, savedOnly, savedSet, openOnly, urgencyById]);

  const filtered = useMemo(
    () =>
      sortOpportunities(
        beforeWhere.filter((o) => isApplicable(o.region, where)),
        sort,
        urgencyById,
      ),
    [beforeWhere, where, sort, urgencyById],
  );

  // Listings with a real venue, for the globe. All results, not just this page.
  const pins = useMemo<GlobePin[]>(
    () =>
      filtered.flatMap((o) =>
        o.place
          ? [
              {
                id: o.id,
                name: o.name,
                category: o.category,
                placeName: o.place.name,
                lat: o.place.lat,
                lng: o.place.lng,
              },
            ]
          : [],
      ),
    [filtered],
  );

  // A pin was clicked: turn to its page in the list and point at the card.
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [focusId, setFocusId] = useState<number | null>(null);
  const onSelectPin = (id: number) => {
    const i = filtered.findIndex((o) => o.id === id);
    if (i < 0) return;
    setPage(Math.floor(i / PAGE_SIZE) + 1);
    setFocusId(id);
  };
  useEffect(() => {
    if (focusId === null) return;
    document
      .getElementById(`opp-${focusId}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
    const t = setTimeout(() => setFocusId(null), 2200);
    return () => clearTimeout(t);
  }, [focusId, page]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const goTo = (p: number) => {
    setPage(p);
    document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const clearAll = () => {
    setSavedOnly(false);
    setOpenOnly(false);
    navigate({
      search: { category: "all", difficulty: "all", grade: "all", where: "all", q: "", sort },
      replace: true,
      resetScroll: false,
    });
  };

  return (
    <>
      <SiteHeader />

      <main className="opps-page">
        <header className="opps-head">
          <span className="eyebrow">Explore</span>
          <h1>All opportunities</h1>
          <p>
            {opportunities.length} scholarships, competitions, programs and more. Spin the globe or
            pick a province to see what you can apply to.
          </p>
        </header>

        <div className="opps-toolbar">
          <label className="opps-search">
            <Search size={18} strokeWidth={1.9} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search by name, eligibility or keyword"
              aria-label="Search opportunities"
              value={search}
              onChange={(e) => set({ q: e.target.value })}
            />
          </label>

          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <button type="button" className={buttonClass("secondary", "md", "opps-filter-btn")}>
                <SlidersHorizontal size={16} aria-hidden="true" />
                Filters
                {sheetFilterCount > 0 && <span className="opps-badge">{sheetFilterCount}</span>}
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="opps-sheet">
              <SheetHeader>
                <SheetTitle className="opps-sheet-title">Filters</SheetTitle>
                <SheetDescription className="opps-sheet-sub">
                  {filtered.length} {filtered.length === 1 ? "result" : "results"}
                </SheetDescription>
              </SheetHeader>

              <FilterGroup label="Where do you live?">
                <select
                  className="opps-select"
                  value={where}
                  onChange={(e) => set({ where: e.target.value })}
                  aria-label="Where do you live?"
                >
                  <option value="all">Anywhere</option>
                  {PROVINCES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                  <option value="outside">Outside Canada</option>
                </select>
              </FilterGroup>

              <FilterGroup label="Grade">
                {GRADE_FILTERS.map((g) => (
                  <Chip key={g} on={grade === g} onClick={() => set({ grade: g })}>
                    {g === "all" ? "Any" : g}
                  </Chip>
                ))}
              </FilterGroup>

              <FilterGroup label="Difficulty">
                {DIFFICULTIES.map((d) => (
                  <Chip key={d} on={difficulty === d} onClick={() => set({ difficulty: d })}>
                    {d === "all" ? "Any" : d}
                  </Chip>
                ))}
              </FilterGroup>

              <FilterGroup label="Show only">
                <Chip on={openOnly} onClick={() => setOpenOnly((v) => !v)}>
                  Open now
                </Chip>
                <Chip on={savedOnly} onClick={() => setSavedOnly((v) => !v)}>
                  <Heart size={13} strokeWidth={2} fill={savedOnly ? "currentColor" : "none"} />
                  Saved ({savedCount})
                </Chip>
              </FilterGroup>

              <div className="opps-sheet-actions">
                {anyFilter && (
                  <button type="button" className={buttonClass("ghost", "md")} onClick={clearAll}>
                    Clear all
                  </button>
                )}
                <button
                  type="button"
                  className={buttonClass("primary", "md")}
                  onClick={() => setSheetOpen(false)}
                >
                  Show {filtered.length} results
                </button>
              </div>
            </SheetContent>
          </Sheet>

          <Select value={sort} onValueChange={(v) => set({ sort: v })}>
            <SelectTrigger className="ss-sort-trigger opps-sort" aria-label="Sort opportunities">
              <SelectValue>{OPP_SORT_LABELS[sort] ?? "Deadline (soonest)"}</SelectValue>
            </SelectTrigger>
            <SelectContent className="ss-sort-menu" align="end">
              {Object.entries(OPP_SORT_LABELS).map(([value, label]) => (
                <SelectItem key={value} className="ss-sort-item" value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="opps-cats" role="group" aria-label="Category">
          <Chip on={category === "all"} onClick={() => set({ category: "all" })}>
            All
          </Chip>
          {categories.map((c) => (
            <Chip key={c.id} on={category === c.id} onClick={() => set({ category: c.id })}>
              {c.name}
            </Chip>
          ))}
        </div>

        <div className="opps-view" role="group" aria-label="View">
          <button
            type="button"
            aria-pressed={view === "list"}
            className={view === "list" ? "is-on" : ""}
            onClick={() => setView("list")}
          >
            <List size={16} aria-hidden="true" /> List
          </button>
          <button
            type="button"
            aria-pressed={view === "map"}
            className={view === "map" ? "is-on" : ""}
            onClick={() => setView("map")}
          >
            <Globe2 size={16} aria-hidden="true" /> Globe
          </button>
        </div>

        <div className={`opps-layout opps-layout--${view}`}>
          <section className="opps-results" id="results" aria-label="Results">
            <div className="opps-count" aria-live="polite">
              <strong>{filtered.length}</strong> {filtered.length === 1 ? "result" : "results"}
              {where !== "all" && <> you can apply to from {whereLabel(where)}</>}
              {anyFilter && (
                <button type="button" className="opps-clear" onClick={clearAll}>
                  Clear filters
                </button>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="opps-empty">
                <Mascot name="pip-think" width={110} />
                {savedOnly && savedCount === 0 ? (
                  <p>Nothing saved yet. Tap the heart on any opportunity to keep it here.</p>
                ) : (
                  <p>Nothing matches those filters. Try removing one.</p>
                )}
                <button type="button" className={buttonClass("secondary", "md")} onClick={clearAll}>
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                <div
                  className="ocard-grid"
                  key={`${category}|${difficulty}|${grade}|${where}|${sort}|${page}|${savedOnly}|${openOnly}`}
                >
                  {shown.map((o) => (
                    <OppCard key={o.id} o={o} onHover={setHoveredId} flash={focusId === o.id} />
                  ))}
                </div>
                {pages > 1 && <Pager page={page} pages={pages} onPage={goTo} />}
              </>
            )}
          </section>

          <aside className="opps-map" aria-label="Globe of opportunities">
            <div className="opps-globe">
              <Globe
                pins={pins}
                where={where}
                hoveredId={hoveredId}
                onSelect={onSelectPin}
                onPickProvince={(w) => set({ where: w })}
              />
              <p className="opps-globe-chip">
                <strong>{filtered.length}</strong> in the list, <strong>{pins.length}</strong> on
                the globe
              </p>
            </div>
            <p className="opps-globe-note">
              Pins mark listings that happen at a place. Online and Canada-wide ones are in the list
              only. Click a province to filter.
            </p>
          </aside>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="opps-group">
      <legend>{label}</legend>
      <div className="opps-group-body">{children}</div>
    </fieldset>
  );
}

function Chip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`fchip ${on ? "is-on" : ""}`}
      aria-pressed={on}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function Pager({
  page,
  pages,
  onPage,
}: {
  page: number;
  pages: number;
  onPage: (p: number) => void;
}) {
  // First, last, and one either side of the current page.
  const nums = [...new Set([1, page - 1, page, page + 1, pages])]
    .filter((n) => n >= 1 && n <= pages)
    .sort((a, b) => a - b);
  return (
    <nav className="pager" aria-label="Pages">
      <button type="button" disabled={page === 1} onClick={() => onPage(page - 1)}>
        <ChevronLeft size={16} aria-hidden="true" /> Previous
      </button>
      <ol>
        {nums.map((n, i) => (
          <li key={n}>
            {i > 0 && n - nums[i - 1] > 1 && <span className="pager-gap">…</span>}
            <button
              type="button"
              className={n === page ? "is-on" : ""}
              aria-current={n === page ? "page" : undefined}
              aria-label={`Page ${n}`}
              onClick={() => onPage(n)}
            >
              {n}
            </button>
          </li>
        ))}
      </ol>
      <button type="button" disabled={page === pages} onClick={() => onPage(page + 1)}>
        Next <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}
