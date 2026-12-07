import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Instagram } from "lucide-react";
import { pageMeta, SITE } from "@/lib/site";
import { opportunities, categories, type Opportunity } from "@/lib/opportunities";
import { profiles } from "@/lib/profiles";
import { partners } from "@/lib/partners";
import { categoryConfig, categoryNameById } from "@/lib/categoryDisplay";
import { buttonClass } from "@/components/Button";
import { Mascot, type MascotName } from "@/components/Mascot";
import { Reveal } from "@/components/Reveal";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const Route = createFileRoute("/")({
  head: () => ({ meta: pageMeta() }),
  component: Index,
});

/* Three real listings pinned to the hero board, one per category. Picked by
   fixed fields only (no dates), so the server and browser render the same. */
const pinned: Opportunity[] = ["scholarships", "competitions", "summer-programs"]
  .map(
    (cat) =>
      opportunities.find((o) => o.category === cat && o.verified && o.deadlineStatus === "open") ??
      opportunities.find((o) => o.category === cat),
  )
  .filter((o): o is Opportunity => Boolean(o));

const stats = [
  { n: opportunities.length, label: "opportunities, checked by hand" },
  { n: profiles.length, label: "admitted student profiles" },
  { n: partners.length, label: "student-run organizations" },
  { n: categories.length, label: "kinds of opportunity" },
];

interface Way {
  num: string;
  label: string;
  title: string;
  body: string;
  to: "/opportunities" | "/profiles" | "/start" | "/organizations";
  cta: string;
  mascot: MascotName;
  shot: string;
  url: string;
}

const ways: Way[] = [
  {
    num: "01",
    label: "The directory",
    title: `Browse ${opportunities.length} opportunities in one place.`,
    body: "Scholarships, competitions, summer programs, internships, volunteering and grants. Filter by grade, province and deadline, and save the ones you like.",
    to: "/opportunities",
    cta: "Browse opportunities",
    mascot: "pip-magnifier",
    shot: "/home/directory.png",
    url: "theopportunityboard.org/opportunities",
  },
  {
    num: "02",
    label: "Build my board",
    title: "Answer 8 questions, get three picks.",
    body: "Tell us what you're into, where you live and how much time you have. You get one thing to do online, one student organization and one near you, each with the reason we picked it.",
    to: "/start",
    cta: "Build my board",
    mascot: "pip-point",
    shot: "/home/board.png",
    url: "theopportunityboard.org/start",
  },
  {
    num: "03",
    label: "Student profiles",
    title: "See what admitted students actually did.",
    body: "Real extracurriculars, awards and acceptances from students who shared them. Filter by school or major to find people on the path you want.",
    to: "/profiles",
    cta: "See profiles",
    mascot: "friend-ink-cap",
    shot: "/home/profiles.png",
    url: "theopportunityboard.org/profiles",
  },
  {
    num: "04",
    label: "Organizations",
    title: "Join a student-run organization.",
    body: "Clubs, nonprofits and publications run by students, looking for writers, volunteers, interns and leaders.",
    to: "/organizations",
    cta: "Meet the organizations",
    mascot: "friend-yellow-flag",
    shot: "/home/organizations.png",
    url: "theopportunityboard.org/organizations",
  },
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
    q: "Is it really free?",
    a: "Yes. No sign-up, no ads. Saved opportunities and your board live in your own browser.",
  },
];

function Index() {
  return (
    <>
      <SiteHeader />

      <main>
        <section className="home-hero">
          <div className="home-hero-inner">
            <div className="home-hero-copy">
              <span className="eyebrow">For high school students</span>
              <h1>
                Find opportunities <span className="accent-line">that fit you.</span>
              </h1>
              <p className="home-hero-sub">
                Scholarships, competitions, summer programs and more, checked by hand. Answer 8
                quick questions and we'll pick three for you.
              </p>
              <div className="home-hero-actions">
                <Link to="/start" className={buttonClass("primary", "lg")}>
                  Build my board <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link to="/opportunities" className={buttonClass("secondary", "lg")}>
                  Browse all {opportunities.length}
                </Link>
              </div>
            </div>

            <div className="home-board" aria-hidden="true">
              <span className="home-board-shape home-board-shape--blue" />
              <span className="home-board-shape home-board-shape--yellow" />
              {pinned.map((o, i) => (
                <div
                  key={o.id}
                  className={`board-note board-note--${i + 1}`}
                  style={{ borderTopColor: categoryConfig[o.category]?.color }}
                >
                  <span className="board-pin" />
                  <span className="board-note-cat">{categoryNameById[o.category]}</span>
                  <span className="board-note-name">{o.name}</span>
                  <span className="board-note-amount">{o.amount}</span>
                </div>
              ))}
              <Mascot name="pip-wave" width={190} priority className="board-pip mascot--float" />
            </div>
          </div>
        </section>

        <section className="home-stats" aria-label="The Opportunity Board in numbers">
          <dl>
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.n}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="home-ways" aria-labelledby="ways-h">
          <div className="home-section-head">
            <span className="eyebrow">How it works</span>
            <h2 id="ways-h">Four ways to find your next opportunity</h2>
          </div>
          <div className="ways-list">
            {ways.map((w, i) => (
              <Reveal key={w.num}>
                <div className={`way ${i % 2 ? "way--flip" : ""}`}>
                  <div className="way-text">
                    <p className="way-label">
                      <span className="way-num">{w.num}</span>
                      {w.label}
                    </p>
                    <h3>{w.title}</h3>
                    <p className="way-body">{w.body}</p>
                    <Link to={w.to} className={buttonClass("link", "md")}>
                      {w.cta} <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="way-visual">
                    <div className="browser-frame">
                      <div className="browser-bar" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                        <span className="browser-url">{w.url}</span>
                      </div>
                      <img
                        src={w.shot}
                        alt=""
                        width={1280}
                        height={800}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <Mascot name={w.mascot} width={112} className="way-mascot" />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="home-faq" aria-labelledby="faq-h">
          <div className="home-section-head">
            <span className="eyebrow">Questions</span>
            <h2 id="faq-h">Good to know</h2>
          </div>
          <div className="home-faq-list">
            {faqs.map((f) => (
              <details key={f.q} className="home-faq-item">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="home-ig">
          <div className="home-ig-inner">
            <Mascot name="friend-blue-mic" width={120} className="home-ig-mascot" />
            <div>
              <h2>New deadlines every week on Instagram</h2>
              <p>
                Follow {SITE.instagramHandle} for roundups, closing-soon reminders and student
                stories.
              </p>
            </div>
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass("secondary", "lg", "home-ig-btn")}
            >
              <Instagram size={18} aria-hidden="true" /> Follow {SITE.instagramHandle}
            </a>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
