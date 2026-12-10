import { createFileRoute, Link } from "@tanstack/react-router";
import { SITE, mailto, pageMeta } from "@/lib/site";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Mascot } from "@/components/Mascot";
import { buttonClass } from "@/components/Button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: pageMeta({
      title: "About",
      description: `${SITE.name} finds scholarships, competitions, programs and more for high school students, links each one to its official page, and shares them on Instagram at ${SITE.instagramHandle}.`,
    }),
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <SiteHeader />

      <main className="prose-page">
        <div className="prose-page-head">
          <div>
            <span className="eyebrow">About</span>
            <h1>Built by students, for students</h1>
            <p className="prose-lead">
              {SITE.name} finds opportunities for high school students, links each one to its
              official page, and puts them all in one place.
            </p>
          </div>
          <Mascot name="pip-wave" width={150} priority className="prose-page-mascot" />
        </div>

        <div className="prose">
          <h2>What you'll find here</h2>
          <p>
            Scholarships, competitions, summer programs, internships, volunteering and grants, plus
            real profiles of admitted students so you can see what worked for them. Every listing
            says who it's for, what it costs and when it's due.
          </p>

          <h2>How we check listings</h2>
          <p>
            Before a listing goes up we check the deadline, cost and eligibility against the
            official page. Dates we couldn't confirm are marked "Est.", so check the official page
            before you apply. If something changes or a link breaks, tell us and we'll fix it.
          </p>

          <h2>Follow along</h2>
          <p>
            We post new opportunities on Instagram at{" "}
            <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer">
              {SITE.instagramHandle}
            </a>
            . Want to suggest one or get in touch? Email us at <a href={mailto()}>{SITE.email}</a>.
          </p>
        </div>

        <div className="prose-cta">
          <p>Not sure where to start? Answer a few questions and Pip will pick three for you.</p>
          <Link to="/start" className={buttonClass("primary", "lg")}>
            Build my board
          </Link>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
