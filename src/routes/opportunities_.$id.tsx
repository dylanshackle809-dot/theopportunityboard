import { createFileRoute, Link } from "@tanstack/react-router";
import type { CSSProperties, ElementType } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  HandHeart,
  Heart,
  Sun,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import { SITE } from "@/lib/site";
import { opportunities, type Opportunity } from "@/lib/opportunities";
import { profiles } from "@/lib/profiles";
import { categoryConfig, categoryNameById } from "@/lib/categoryDisplay";
import { deadlineUrgency, formatDeadline } from "@/lib/dates";
import { useSavedOpportunities } from "@/hooks/useSavedOpportunities";
import { buttonClass } from "@/components/Button";
import { Mascot } from "@/components/Mascot";
import { OppCard } from "@/components/OppCard";
import { OrgLogo } from "@/components/OrgLogo";
import { regionLabel } from "@/lib/regions";
import { ProfileAvatar } from "@/components/ProfilesShell";
import { ShareButton } from "@/components/ShareButton";
import { StatusPill } from "@/components/StatusPill";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const categoryIcon: Record<string, ElementType> = {
  scholarships: GraduationCap,
  volunteering: HandHeart,
  competitions: Trophy,
  internships: Briefcase,
  "summer-programs": Sun,
  grants: Banknote,
};

/** Singular label for "More ___" links. */
const singular: Record<string, string> = {
  scholarships: "scholarships",
  volunteering: "volunteering roles",
  competitions: "competitions",
  internships: "internships",
  "summer-programs": "summer programs",
  grants: "grants",
};

export const Route = createFileRoute("/opportunities_/$id")({
  // The loader is split into its own chunk (see vite.config.ts), so the
  // listings data stays out of the entry bundle that every page loads.
  loader: ({ params }) => {
    const opp = opportunities.find((o) => o.id === Number(params.id));
    return {
      title: opp ? `${opp.name} | ${SITE.name}` : `Opportunity | ${SITE.name}`,
      description: opp
        ? `${opp.description} Deadline: ${formatDeadline(opp.deadline)}. Award: ${opp.amount}.`
        : `A student opportunity on ${SITE.name}.`,
    };
  },
  head: ({ loaderData }) => {
    const title = loaderData?.title ?? `Opportunity | ${SITE.name}`;
    const description = loaderData?.description ?? `A student opportunity on ${SITE.name}.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
    };
  },
  component: OpportunityDetail,
});

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Profiles whose activities name this opportunity. */
function studentsWhoDid(o: Opportunity) {
  const name = norm(o.name.replace(/\(.*?\)/g, ""));
  if (name.length < 6) return [];
  return profiles.filter((p) =>
    p.extracurriculars.some((e) => norm(`${e.role} ${e.org} ${e.description}`).includes(name)),
  );
}

function deadlineNote(o: Opportunity): string | null {
  const dl = deadlineUrgency(o);
  if (dl.days !== null) {
    if (dl.days <= 60) return dl.line;
    return `About ${Math.round(dl.days / 30)} months away`;
  }
  if (dl.line === "Check site") return "That date has passed. Check the site for the next round.";
  return null;
}

function OpportunityDetail() {
  const { id } = Route.useParams();
  const opp = opportunities.find((o) => o.id === Number(id));
  const { isSaved, toggle } = useSavedOpportunities();

  if (!opp) {
    return (
      <>
        <SiteHeader />
        <main className="status-screen">
          <Mascot name="pip-think" width={150} />
          <h1>We couldn't find that opportunity</h1>
          <p>It may have been removed, or the link has a typo.</p>
          <Link to="/opportunities" className={buttonClass("primary", "md")}>
            Browse opportunities
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  const cfg = categoryConfig[opp.category];
  const Icon = categoryIcon[opp.category] ?? GraduationCap;
  const saved = isSaved(opp.id);
  const note = deadlineNote(opp);
  const students = studentsWhoDid(opp);
  const related = opportunities
    .filter(
      (o) =>
        o.category === opp.category && o.id !== opp.id && deadlineUrgency(o).urgency !== "closed",
    )
    .slice(0, 3);

  const onToggleSave = () => {
    const nowSaved = toggle(opp.id);
    toast(nowSaved ? "Saved" : "Removed", {
      description: nowSaved
        ? `${opp.name} added to your saved list.`
        : `${opp.name} removed from your saved list.`,
    });
  };

  const theme = {
    "--cat": cfg?.color ?? "var(--brand-blue)",
    "--cat-soft": cfg?.soft ?? "var(--bg-secondary)",
  } as CSSProperties;

  return (
    <>
      <SiteHeader />
      <main className="detail" style={theme}>
        <header className="detail-hero">
          <div className="detail-wrap">
            <Link to="/opportunities" className="detail-back">
              <ArrowLeft size={15} aria-hidden="true" /> All opportunities
            </Link>
            <div className="detail-tags">
              <span className="detail-cat">
                <Icon size={13} strokeWidth={2.2} aria-hidden="true" />
                {categoryNameById[opp.category] ?? opp.category}
              </span>
              <StatusPill opp={opp} />
              {opp.stem && <span className="detail-tag">STEM</span>}
              {opp.verified && (
                <span className="detail-tag detail-tag--checked">
                  <CheckCircle2 size={13} aria-hidden="true" /> Checked by hand
                </span>
              )}
            </div>
            <div className="detail-titlerow">
              <OrgLogo o={opp} size="lg" />
              <h1>{opp.name}</h1>
            </div>
            <p className="detail-lede">{opp.description}</p>
          </div>
        </header>

        <div className="detail-wrap detail-grid">
          <div className="detail-main">
            <dl className="facts">
              <div className="fact fact--deadline">
                <dt>Deadline</dt>
                <dd>{formatDeadline(opp.deadline)}</dd>
                {note && <dd className="fact-note">{note}</dd>}
              </div>
              <div className="fact">
                <dt>Award or cost</dt>
                <dd>{opp.amount}</dd>
                {opp.compensated && <dd className="fact-note">You get paid or win money</dd>}
              </div>
              <div className="fact">
                <dt>Time</dt>
                <dd>{opp.timeCommitment}</dd>
              </div>
              <div className="fact">
                <dt>Difficulty</dt>
                <dd>{opp.difficulty}</dd>
              </div>
              <div className="fact fact--wide">
                <dt>Who can apply</dt>
                <dd>{opp.eligibility}</dd>
              </div>
              <div className="fact">
                <dt>Grades</dt>
                <dd>{opp.gradeLevels.join(", ")}</dd>
              </div>
              <div className="fact">
                <dt>Where</dt>
                <dd>{regionLabel(opp.region)}</dd>
              </div>
            </dl>

            {students.length > 0 && (
              <section className="detail-section" aria-labelledby="did-this">
                <h2 id="did-this">Students who did this</h2>
                {students.map((p) => (
                  <Link key={p.id} to="/profiles/$id" params={{ id: p.id }} className="person-row">
                    <ProfileAvatar name={p.name} photo={p.photo} theme={p.themes[0]} />
                    <span className="person-row-text">
                      <strong>{p.name}</strong>
                      <span className="person-row-meta">
                        {p.major}. See their activities and where they got in.
                      </span>
                    </span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                ))}
              </section>
            )}
          </div>

          <aside className="detail-apply">
            <h2>Ready to apply?</h2>
            <p>You'll apply on the official site. Double-check the deadline there.</p>
            <a
              href={opp.link}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass("primary", "lg", "detail-apply-btn")}
            >
              Apply on the official site <ExternalLink size={16} aria-hidden="true" />
            </a>
            <div className="detail-apply-row">
              <button
                type="button"
                className={buttonClass("secondary", "md")}
                onClick={onToggleSave}
                aria-pressed={saved}
              >
                <Heart size={15} strokeWidth={2} fill={saved ? "currentColor" : "none"} />
                {saved ? "Saved" : "Save"}
              </button>
              <ShareButton
                path={`/opportunities/${opp.id}`}
                title={opp.name}
                text={opp.description}
                variant="labeled"
              />
            </div>
            <Link
              to="/opportunities"
              search={{ category: opp.category }}
              className={buttonClass("link", "md")}
            >
              More {singular[opp.category] ?? "opportunities"}{" "}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="detail-related" aria-labelledby="related-h">
            <div className="detail-wrap">
              <h2 id="related-h">More {singular[opp.category] ?? "like this"}</h2>
              <div className="ocard-grid">
                {related.map((o) => (
                  <OppCard key={o.id} o={o} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
