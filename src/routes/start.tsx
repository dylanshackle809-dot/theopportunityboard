import { createFileRoute, Link } from "@tanstack/react-router";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  Backpack,
  BadgeCheck,
  Banknote,
  BookOpen,
  Briefcase,
  CalendarDays,
  CalendarRange,
  Check,
  ClipboardCheck,
  Code,
  Flag,
  FlaskConical,
  GraduationCap,
  Hammer,
  HandHeart,
  HeartHandshake,
  HeartPulse,
  Infinity as InfinityIcon,
  Landmark,
  Laptop,
  Leaf,
  MapPin,
  Megaphone,
  Palette,
  PenLine,
  Search,
  Shuffle,
  Sun,
  Timer,
  Trophy,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { pageMeta } from "@/lib/site";
import {
  MAX_GOALS,
  MAX_INTERESTS,
  ROADMAP_STORAGE_KEY,
  buildRoadmap,
  costOptions,
  emptyRoadmap,
  formatOptions,
  goalOptions,
  gradeOptions,
  interestOptions,
  isComplete,
  styleOptions,
  timeOptions,
  type Choice,
  type OpportunityPick,
  type RoadmapAnswers,
  type ScoredPartner,
} from "@/lib/roadmap";
import { categoryNameById } from "@/lib/categoryDisplay";
import { buttonClass } from "@/components/Button";
import { LocationPicker } from "@/components/LocationPicker";
import { Pip, type PipPose } from "@/components/Pip";
import { StatusPill } from "@/components/StatusPill";
import { ProfileAvatar } from "@/components/ProfilesShell";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { OrgLogo } from "@/components/OrgLogo";

export const Route = createFileRoute("/start")({
  head: () => ({
    meta: pageMeta({
      title: "Build my board",
      description:
        "Answer 8 quick questions and get three opportunities picked for you: one online, one student organization and one near you.",
    }),
  }),
  component: StartPage,
});

/** An icon for every answer, by option id. Provinces have none. */
const ICONS: Record<string, LucideIcon> = {
  science: Atom,
  tech: Code,
  health: HeartPulse,
  business: Briefcase,
  writing: PenLine,
  arts: Palette,
  environment: Leaf,
  community: Users,
  policy: Landmark,
  money: Banknote,
  experience: Briefcase,
  challenge: Trophy,
  summer: Sun,
  hours: HandHeart,
  build: Hammer,
  compete: Trophy,
  research: FlaskConical,
  lead: Megaphone,
  help: HeartHandshake,
  create: PenLine,
  "9-10": Backpack,
  "11-12": BookOpen,
  after: GraduationCap,
  online: Laptop,
  "in-person": MapPin,
  either: Shuffle,
  weekend: CalendarDays,
  weeks: CalendarRange,
  any: InfinityIcon,
  free: BadgeCheck,
  "paid-ok": Wallet,
};
// "hours" is both a goal (volunteer hours) and a time answer; the time one gets a timer.
const TIME_ICONS: Record<string, LucideIcon> = { hours: Timer };

/** Pip reacts as the questions go by. */
const POSES: PipPose[] = ["wave", "think", "point", "idle", "point", "think", "idle", "cheer"];

type Key = keyof RoadmapAnswers;

interface Question {
  key: Key;
  title: string;
  sub: string;
  options: Choice[];
  multi?: number; // max picks when it's a multi-select
  compact?: boolean;
  /** A city search instead of a list of options. */
  location?: boolean;
}

const QUESTIONS: Question[] = [
  {
    key: "interests",
    title: "What are you into?",
    sub: `Pick up to ${MAX_INTERESTS}.`,
    options: interestOptions,
    multi: MAX_INTERESTS,
  },
  {
    key: "goals",
    title: "What are you looking for?",
    sub: `Pick up to ${MAX_GOALS}.`,
    options: goalOptions,
    multi: MAX_GOALS,
  },
  {
    key: "style",
    title: "How do you like to work?",
    sub: "Pick the one that sounds most like you.",
    options: styleOptions,
  },
  {
    key: "grade",
    title: "What grade are you in?",
    sub: "This school year.",
    options: gradeOptions,
  },
  {
    key: "where",
    title: "Where are you based?",
    sub: "We will favor nearby in-person programs and keep strong virtual options in the mix.",
    options: [],
    location: true,
  },
  {
    key: "format",
    title: "Online or in person?",
    sub: "We'll still find one of each if you say either.",
    options: formatOptions,
  },
  {
    key: "time",
    title: "How much time do you have?",
    sub: "Roughly, for one opportunity.",
    options: timeOptions,
  },
  {
    key: "cost",
    title: "Does it need to be free?",
    sub: "Some programs charge a fee.",
    options: costOptions,
  },
];

type Phase = "intro" | "building" | "results" | number;

interface Saved {
  answers: RoadmapAnswers;
  savedAt: string;
}

function readSaved(): Saved | null {
  try {
    const raw = localStorage.getItem(ROADMAP_STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Saved;
    return isComplete(saved.answers) ? saved : null;
  } catch {
    return null;
  }
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function StartPage() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [answers, setAnswers] = useState<RoadmapAnswers>(emptyRoadmap);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");

  useEffect(() => setSaved(readSaved()), []);

  // Focus the new heading whenever the screen changes (skip the first render).
  const headingRef = useRef<HTMLElement | null>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    headingRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, [phase]);

  const finish = () => {
    setPhase("building");
    try {
      const entry: Saved = { answers, savedAt: new Date().toISOString() };
      localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify(entry));
      setSaved(entry);
    } catch {
      /* private mode: the board still shows, it just isn't kept */
    }
  };

  const restart = () => {
    setAnswers(emptyRoadmap);
    setPhase(0);
  };

  return (
    <>
      <SiteHeader />
      <main className="quiz-page">
        {phase === "intro" && (
          <Intro
            headingRef={headingRef}
            saved={saved}
            onStart={() => setPhase(0)}
            onResume={() => {
              if (!saved) return;
              setAnswers(saved.answers);
              setPhase("results");
            }}
          />
        )}
        {typeof phase === "number" && (
          <QuestionStep
            index={phase}
            dir={dir}
            answers={answers}
            setAnswers={setAnswers}
            headingRef={headingRef}
            onBack={() => {
              setDir("back");
              setPhase(phase === 0 ? "intro" : phase - 1);
            }}
            onNext={() => {
              setDir("fwd");
              if (phase === QUESTIONS.length - 1) finish();
              else setPhase(phase + 1);
            }}
          />
        )}
        {phase === "building" && (
          <Building headingRef={headingRef} onDone={() => setPhase("results")} />
        )}
        {phase === "results" && (
          <Results answers={answers} headingRef={headingRef} onRestart={restart} />
        )}
      </main>
      <SiteFooter />
    </>
  );
}

type HeadingRef = MutableRefObject<HTMLElement | null>;

/* ------------------------------------------------------------------ */

function Intro({
  headingRef,
  saved,
  onStart,
  onResume,
}: {
  headingRef: HeadingRef;
  saved: Saved | null;
  onStart: () => void;
  onResume: () => void;
}) {
  return (
    <section className="quiz-intro">
      <Pip pose="wave" width={168} track />
      <h1
        ref={(el) => {
          headingRef.current = el;
        }}
        tabIndex={-1}
      >
        Find what fits you in 8 questions
      </h1>
      <p className="quiz-intro-sub">
        About a minute. You get three picks: one you can do online, one student organization and one
        near you, each with the reason we picked it.
      </p>
      <div className="quiz-intro-actions">
        <button type="button" className={buttonClass("primary", "lg")} onClick={onStart}>
          Start <ArrowRight size={18} aria-hidden="true" />
        </button>
        {saved && (
          <button type="button" className={buttonClass("secondary", "lg")} onClick={onResume}>
            View your last board
          </button>
        )}
      </div>
      <p className="quiz-intro-note">No account needed. Your answers stay on this device.</p>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function QuestionStep({
  index,
  dir,
  answers,
  setAnswers,
  headingRef,
  onBack,
  onNext,
}: {
  index: number;
  dir: "fwd" | "back";
  answers: RoadmapAnswers;
  setAnswers: Dispatch<SetStateAction<RoadmapAnswers>>;
  headingRef: HeadingRef;
  onBack: () => void;
  onNext: () => void;
}) {
  const q = QUESTIONS[index];
  const value = answers[q.key];
  const picked = (id: string) =>
    Array.isArray(value) ? value.includes(id as never) : value === id;
  const answered = Array.isArray(value) ? value.length > 0 : value !== null;
  const full = q.multi !== undefined && Array.isArray(value) && value.length >= q.multi;
  const last = index === QUESTIONS.length - 1;
  const count = Array.isArray(value) ? value.length : 0;

  const choose = (id: string) =>
    setAnswers((a) => {
      if (q.multi === undefined) return { ...a, [q.key]: id };
      const list = a[q.key] as string[];
      if (list.includes(id)) return { ...a, [q.key]: list.filter((x) => x !== id) };
      if (list.length >= q.multi) return a;
      return { ...a, [q.key]: [...list, id] };
    });

  const Pose = POSES[index] ?? "idle";
  return (
    <section className="quiz-step">
      <form
        className="quiz-card"
        onSubmit={(e) => {
          e.preventDefault();
          if (answered) onNext();
        }}
      >
        <div className="quiz-progress">
          <p className="quiz-count">
            Question {index + 1} of {QUESTIONS.length}
          </p>
          <div
            className="quiz-bar"
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuemin={0}
            aria-valuemax={QUESTIONS.length}
            aria-valuenow={index + 1}
          >
            <span style={{ width: `${((index + 1) / QUESTIONS.length) * 100}%` }} />
          </div>
        </div>

        {/* Keyed so each question slides in; Pip sits outside so his pose changes smoothly. */}
        <fieldset>
          <div className="quiz-head">
            <Pip pose={Pose} width={84} />
            <div key={index} className={`quiz-head-text quiz-slide quiz-slide--${dir}`}>
              <legend
                ref={(el) => {
                  headingRef.current = el;
                }}
                tabIndex={-1}
                className="quiz-h"
              >
                {q.title}
              </legend>
              <p className="quiz-sub">{q.sub}</p>
            </div>
          </div>

          {q.multi !== undefined && (
            <p className="quiz-dots" aria-live="polite">
              {Array.from({ length: q.multi }, (_, i) => (
                <i key={i} className={i < count ? "is-on" : ""} />
              ))}
              <span>
                {count} of {q.multi} picked
              </span>
            </p>
          )}

          {q.location && (
            <div key={`loc-${index}`} className={`quiz-slide quiz-slide--${dir}`}>
              <LocationPicker
                chosen={answers.place}
                skipped={answers.where === "all" && !answers.place}
                onPick={(pl) =>
                  setAnswers((a) => ({
                    ...a,
                    where: pl.where,
                    place: pl.short,
                    coords: [Math.round(pl.lat * 100) / 100, Math.round(pl.lng * 100) / 100],
                  }))
                }
                onSkip={() =>
                  setAnswers((a) => ({ ...a, where: "all", place: null, coords: null }))
                }
                onClear={() =>
                  setAnswers((a) => ({ ...a, where: null, place: null, coords: null }))
                }
              />
            </div>
          )}

          <div
            key={index}
            hidden={q.location}
            className={`quiz-options quiz-slide quiz-slide--${dir} ${q.compact ? "quiz-options--compact" : ""}`}
          >
            {q.options.map((o) => {
              const on = picked(o.id);
              const Icon = (q.key === "time" && TIME_ICONS[o.id]) || ICONS[o.id];
              return (
                <label
                  key={o.id}
                  className={`quiz-opt ${on ? "is-on" : ""} ${!on && full ? "is-off" : ""}`}
                >
                  <input
                    type={q.multi !== undefined ? "checkbox" : "radio"}
                    name={q.key}
                    value={o.id}
                    checked={on}
                    disabled={!on && full}
                    onChange={() => choose(o.id)}
                  />
                  {Icon && (
                    <span className="quiz-opt-icon" aria-hidden="true">
                      <Icon size={19} strokeWidth={2} />
                    </span>
                  )}
                  <span className="quiz-opt-text">
                    <span className="quiz-opt-label">{o.label}</span>
                    {o.hint && <span className="quiz-opt-hint">{o.hint}</span>}
                  </span>
                  <span className="quiz-opt-check" aria-hidden="true">
                    <Check size={12} strokeWidth={3} />
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="quiz-actions">
          <button type="button" className={buttonClass("secondary", "lg")} onClick={onBack}>
            <ArrowLeft size={17} aria-hidden="true" /> Back
          </button>
          <button type="submit" className={buttonClass("primary", "lg")} disabled={!answered}>
            {last ? "Build my board" : "Next"} <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </form>
    </section>
  );
}

/* ------------------------------------------------------------------ */

const BUILD_STEPS: { label: string; doing: string; Icon: LucideIcon }[] = [
  { label: "Your answers", doing: "Reading your answers", Icon: ClipboardCheck },
  { label: "Profiles", doing: "Finding students like you", Icon: UserRound },
  { label: "Organizations", doing: "Checking student organizations", Icon: Users },
  { label: "Opportunities", doing: "Searching every opportunity", Icon: Search },
  { label: "Your board", doing: "Pinning your board", Icon: Flag },
];

function Building({ headingRef, onDone }: { headingRef: HeadingRef; onDone: () => void }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const ms = prefersReducedMotion() ? 120 : 520;
    if (step >= BUILD_STEPS.length - 1) {
      const t = setTimeout(onDone, ms + 250);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep((s) => s + 1), ms);
    return () => clearTimeout(t);
  }, [step, onDone]);

  return (
    <section className="quiz-building">
      <Pip pose="think" width={120} />
      <h1
        ref={(el) => {
          headingRef.current = el;
        }}
        tabIndex={-1}
        className="quiz-h"
        aria-live="polite"
      >
        {BUILD_STEPS[step].doing}
      </h1>
      <ol className="build-steps">
        {BUILD_STEPS.map(({ label, Icon }, i) => (
          <li key={label} className={i < step ? "is-done" : i === step ? "is-now" : ""}>
            <span className="build-icon" aria-hidden="true">
              <Icon size={22} strokeWidth={2} />
            </span>
            {label}
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function Results({
  answers,
  headingRef,
  onRestart,
}: {
  answers: RoadmapAnswers;
  headingRef: HeadingRef;
  onRestart: () => void;
}) {
  const board = useMemo(() => buildRoadmap(answers), [answers]);
  const count = [board.online, board.organization, board.local].filter(Boolean).length;
  const firstCategory = goalOptions.find((g) => g.id === answers.goals[0])?.categories[0];
  const grade =
    answers.grade === "9-10" ? "Grades 9–10" : answers.grade === "11-12" ? "Grades 11–12" : "all";

  return (
    <section className="quiz-results">
      <div className="results-head">
        <Pip pose="cheer" width={120} />
        <div>
          <h1
            ref={(el) => {
              headingRef.current = el;
            }}
            tabIndex={-1}
          >
            We found {count} {count === 1 ? "opportunity" : "opportunities"} for you
          </h1>
          <p className="results-sub">
            Picked from {board.eligibleCount} you can apply to right now.
          </p>
        </div>
      </div>

      <div className="results-grid">
        {board.online && (
          <PickCard
            pick={board.online}
            label={board.online.kind === "online" ? "Do it online" : ""}
          />
        )}
        {board.organization && <OrgCard pick={board.organization} />}
        {board.local && (
          <PickCard
            pick={board.local}
            label={board.local.kind === "local" ? "Near you" : "Another one online"}
          />
        )}
      </div>

      {board.profile && (
        <Link to="/profiles/$id" params={{ id: board.profile.id }} className="person-row">
          <ProfileAvatar
            name={board.profile.name}
            photo={board.profile.photo}
            theme={board.profile.themes[0]}
          />
          <span className="person-row-text">
            <span className="person-row-kicker">Someone with your interests</span>
            <strong>{board.profile.name}</strong>
            <span className="person-row-meta">
              {board.profile.major}. See what they did and where they got in.
            </span>
          </span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      )}

      <div className="results-actions">
        <Link
          to="/opportunities"
          search={{
            where: answers.where ?? "all",
            grade,
            category: firstCategory ?? "all",
          }}
          className={buttonClass("primary", "lg")}
        >
          See all your matches <ArrowRight size={18} aria-hidden="true" />
        </Link>
        <button type="button" className={buttonClass("ghost", "lg")} onClick={onRestart}>
          Start over
        </button>
      </div>
    </section>
  );
}

function Why({ reasons }: { reasons: string[] }) {
  return (
    <div className="pick-why">
      <p className="pick-why-h">Why this</p>
      <ul>
        {reasons.slice(0, 3).map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  );
}

function PickCard({ pick, label }: { pick: OpportunityPick; label: string }) {
  const o = pick.opportunity;
  return (
    <article className="pick-card">
      <div className="pick-top">
        <span className="pick-kind">{label}</span>
        <StatusPill opp={o} />
      </div>
      <div className="pick-head">
        <OrgLogo o={o} />
        <h2 className="pick-title">{o.name}</h2>
      </div>
      <p className="pick-meta">
        {categoryNameById[o.category] ?? o.category} · {o.amount}
      </p>
      <Why reasons={pick.reasons} />
      <Link to="/opportunities/$id" params={{ id: String(o.id) }} className="pick-link">
        See details <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </article>
  );
}

function partnerUrl(p: ScoredPartner["partner"]): string | null {
  if (p.website) return p.website;
  if (p.instagram) return `https://www.instagram.com/${p.instagram.replace(/^@/, "")}/`;
  return null;
}

function OrgCard({ pick }: { pick: ScoredPartner }) {
  const p = pick.partner;
  const url = partnerUrl(p);
  return (
    <article className="pick-card pick-card--org">
      <div className="pick-top">
        <span className="pick-kind">Join an organization</span>
        <span className="pick-tag">{p.opportunityType}</span>
      </div>
      <h2 className="pick-title">{p.name}</h2>
      <p className="pick-meta">
        {p.location} · {p.opportunity}
      </p>
      <Why reasons={pick.reasons} />
      {url && (
        <a href={url} target="_blank" rel="noopener noreferrer" className="pick-link">
          Visit {p.website ? "website" : p.instagram} <ArrowRight size={16} aria-hidden="true" />
        </a>
      )}
    </article>
  );
}
