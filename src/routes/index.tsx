import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarClock, Instagram, Sparkles } from "lucide-react";
import { pageMeta, SITE } from "@/lib/site";
import { opportunities, categories } from "@/lib/opportunities";
import { profiles } from "@/lib/profiles";
import { partners } from "@/lib/partners";
import { categoryConfig } from "@/lib/categoryDisplay";
import { formatDeadline } from "@/lib/dates";
import { buttonClass } from "@/components/Button";
import { Pip } from "@/components/Pip";
import { Reveal } from "@/components/Reveal";
import { Globe } from "@/components/globe/Globe";
import type { GlobePin } from "@/components/globe/types";
import { CountUp } from "@/components/home/CountUp";
import { QuizDemo } from "@/components/home/QuizDemo";
import { DirectoryDemo } from "@/components/home/DirectoryDemo";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const Route = createFileRoute("/")({
  head: () => ({ meta: pageMeta() }),
  component: Index,
});

const PINS: GlobePin[] = opportunities.flatMap((o) =>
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
);

const stats = [
  { n: opportunities.length, label: "opportunities, checked by hand" },
  { n: PINS.length, label: "pinned to a real place" },
  { n: profiles.length, label: "admitted student profiles" },
  { n: partners.length, label: "student-run organizations" },
];

const faqs = [
  {
    q: "What is The Opportunity Board?",
    a: "A free directory of opportunities for high school students in Canada and beyond, plus real profiles of admitted students so you can see what worked for them. It's run by students. There are no accounts and no paywalls.",
  },
  {
    q: "How do you check listings?",
    a: "Before a listing goes up we check the deadline, cost and eligibility against the official page. Each one says who it's for, what it costs and when it's due. If something looks wrong, tell us and we'll fix it.",
  },
  {
    q: "How does Build my board pick things for me?",
    a: "It hides anything you can't apply to (wrong grade, wrong province, closed, or paid when you asked for free), then ranks the rest by how well they match your interests, goals and time. Your answers stay in your browser.",
  },
  {
    q: "Why do only some listings have a pin on the globe?",
    a: "A pin means the opportunity happens at a real place, like a campus program or a hospital volunteer role. Canada-wide scholarships and online contests have no single place, so they are in the list without a pin.",
  },
  {
    q: "Is it really free?",
    a: "Yes. No sign-up, no ads. Saved opportunities and your board live in your own browser.",
  },
];

/** The next dated deadlines, for the moving strip. */
function useUpcoming() {
  return useMemo(() => {
    // Local date, not UTC: toISOString() is already "tomorrow" on a
    // North American evening, which dropped deadlines due tomorrow.
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    return opportunities
      .filter(
        (o) => o.deadlineStatus !== "closed" && o.deadlineSort > today && o.deadlineSort < "2099",
      )
      .sort((a, b) => a.deadlineSort.localeCompare(b.deadlineSort))
      .slice(0, 14);
  }, []);
}

function Index() {
  const upcoming = useUpcoming();
  return (
    <>
      <SiteHeader />

      <main className="lp">
        {/* ── Hero ── */}
        <section className="lp-hero">
          <div className="lp-hero-copy">
            <Link to="/opportunities" className="lp-live">
              <span className="lp-live-dot" />
              {opportunities.length} opportunities open to browse
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <h1>
              Find opportunities that{" "}
              <span className="lp-mark">
                fit you.
                <svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M6 15C58 5 118 20 176 11s92-6 118 2" pathLength="1" />
                </svg>
              </span>
            </h1>
            <p className="lp-hero-sub">
              Scholarships, competitions, summer programs and more for high school students, checked
              by hand. Answer 8 quick questions and we'll pick three for you.
            </p>
            <div className="lp-hero-actions">
              <Link to="/start" className={buttonClass("primary", "lg")}>
                Build my board <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/opportunities" className={buttonClass("secondary", "lg")}>
                Explore the globe
              </Link>
            </div>
            <ul className="lp-cats" aria-label="Kinds of opportunity">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    to="/opportunities"
                    search={{ category: c.id }}
                    style={{
                      background: categoryConfig[c.id]?.soft,
                      color: categoryConfig[c.id]?.color,
                    }}
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lp-hero-art">
            <div className="lp-hero-globe">
              <Globe pins={PINS} variant="hero" />
            </div>
            <Pip pose="wave" width={170} track className="lp-hero-pip" />
          </div>
        </section>

        {/* ── Moving strip of what is due next ── */}
        <section className="lp-ticker" aria-label="Deadlines coming up">
          <div className="lp-ticker-track">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 ? true : undefined}>
                {upcoming.map((o) => (
                  <li key={o.id}>
                    <Link
                      to="/opportunities/$id"
                      params={{ id: String(o.id) }}
                      tabIndex={copy === 1 ? -1 : undefined}
                    >
                      <span
                        className="lp-ticker-dot"
                        style={{ background: categoryConfig[o.category]?.color }}
                      />
                      <strong>{o.name}</strong>
                      <span>
                        <CalendarClock size={13} aria-hidden="true" />{" "}
                        {formatDeadline(o.deadline).replace(/^Est\. /, "")}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </section>

        {/* ── Numbers ── */}
        <section className="lp-stats" aria-label="The Opportunity Board in numbers">
          <dl>
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>
                  <CountUp to={s.n} />
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ── Four ways ── */}
        <section className="lp-ways" aria-labelledby="ways-h">
          <Reveal>
            <h2 id="ways-h" className="lp-h2">
              Four ways to find your next thing
            </h2>
          </Reveal>
          <div className="lp-ways-grid">
            <Reveal className="lp-way lp-way--quiz">
              <div className="lp-way-text">
                <h3>Answer 8 questions, get three picks</h3>
                <p>
                  One to do online, one student organization and one near you. Each comes with the
                  reason we picked it.
                </p>
                <Link to="/start" className={buttonClass("primary", "md")}>
                  Build my board <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <QuizDemo />
            </Reveal>

            <Reveal className="lp-way lp-way--dir" delay={90}>
              <div className="lp-way-text">
                <h3>Spin the globe, filter the list</h3>
                <p>
                  Every listing in one place. Filter by grade, province and deadline, and see which
                  ones happen near you.
                </p>
                <Link to="/opportunities" className={buttonClass("secondary", "md")}>
                  Browse opportunities <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <DirectoryDemo total={opportunities.length} pinned={PINS.length} />
            </Reveal>

            <Reveal className="lp-way lp-way--profiles">
              <div className="lp-way-text">
                <h3>See what admitted students did</h3>
                <p>
                  Real activities, awards and acceptances from {profiles.length} students who shared
                  them. Filter by school or major.
                </p>
                <Link to="/profiles" className={buttonClass("link", "md")}>
                  See profiles <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <div className="lp-shot">
                <img src="/home/profiles.png" alt="" width={1280} height={800} loading="lazy" />
                <Pip tone="ink" pose="hold" prop="cap" width={96} className="lp-shot-pip" />
              </div>
            </Reveal>

            <Reveal className="lp-way lp-way--orgs" delay={90}>
              <div className="lp-way-text">
                <h3>Join a student-run organization</h3>
                <p>
                  {partners.length} clubs, nonprofits and publications looking for writers,
                  volunteers, interns and leaders.
                </p>
                <Link to="/organizations" className={buttonClass("link", "md")}>
                  Meet the organizations <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <div className="lp-shot">
                <img
                  src="/home/organizations.png"
                  alt=""
                  width={1280}
                  height={800}
                  loading="lazy"
                />
                <Pip tone="yellow" prop="flag" width={96} className="lp-shot-pip" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── Questions ── */}
        <section className="lp-faq" aria-labelledby="faq-h">
          <Reveal>
            <h2 id="faq-h" className="lp-h2">
              Good to know
            </h2>
          </Reveal>
          <div className="lp-faq-list">
            {faqs.map((f) => (
              <details key={f.q} className="lp-faq-item">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ── Closing band ── */}
        <section className="lp-cta">
          <div className="lp-cta-inner">
            <Pip pose="cheer" width={150} className="lp-cta-pip" />
            <div>
              <h2>Your board takes about a minute</h2>
              <p>No account. Three picks, each with a reason. New deadlines land every week.</p>
              <div className="lp-cta-actions">
                <Link to="/start" className={buttonClass("secondary", "lg", "lp-cta-btn")}>
                  <Sparkles size={18} aria-hidden="true" /> Build my board
                </Link>
                <a
                  href={SITE.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lp-cta-ig"
                >
                  <Instagram size={18} aria-hidden="true" /> Follow {SITE.instagramHandle}
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
