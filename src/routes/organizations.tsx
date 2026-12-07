import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { mailto, pageMeta } from "@/lib/site";
import { partners, type Partner } from "@/lib/partners";
import { buttonClass } from "@/components/Button";
import { Mascot } from "@/components/Mascot";
import { PartnerCard } from "@/components/PartnerDirectory";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const Route = createFileRoute("/organizations")({
  head: () => ({
    meta: pageMeta({
      title: "Organizations",
      description:
        "Student-run clubs, nonprofits and publications looking for volunteers, writers, interns and leaders.",
    }),
  }),
  component: OrganizationsPage,
});

const GROUPS: { id: string; title: string; sub: string; types: string[] }[] = [
  {
    id: "volunteer",
    title: "Volunteer",
    sub: "Events, campaigns and community work that count toward your hours.",
    types: ["Volunteering"],
  },
  {
    id: "lead",
    title: "Lead and mentor",
    sub: "Run teams, organize events and help younger students.",
    types: ["Leadership", "Mentorship"],
  },
  {
    id: "learn",
    title: "Learn, write and intern",
    sub: "Programs, internships and publications that teach you something new.",
    types: ["Program", "Internship", "Writing"],
  },
];

// Organizations near most of our readers (BC and the rest of Canada) come first.
const byLocal = (a: Partner, b: Partner) =>
  (a.region === "BC/Canada" ? 0 : 1) - (b.region === "BC/Canada" ? 0 : 1);

function OrganizationsPage() {
  const grouped = GROUPS.map((g) => ({
    ...g,
    list: partners.filter((p) => g.types.includes(p.opportunityType)).sort(byLocal),
  }));
  const known = new Set(GROUPS.flatMap((g) => g.types));
  const other = partners.filter((p) => !known.has(p.opportunityType));
  if (other.length) grouped[grouped.length - 1].list.push(...other);

  return (
    <>
      <SiteHeader />
      <main className="orgs-page">
        <header className="orgs-head">
          <div>
            <span className="eyebrow">Organizations</span>
            <h1>Join a student-run organization</h1>
            <p>
              {partners.length} clubs, nonprofits and publications run by students, looking for
              people to help. Reach out on their socials to get involved.
            </p>
            <nav className="orgs-jump" aria-label="Jump to a group">
              {grouped.map((g) => (
                <a key={g.id} href={`#${g.id}`} className="fchip">
                  {g.title} <span>{g.list.length}</span>
                </a>
              ))}
            </nav>
          </div>
          <Mascot name="friend-yellow-flag" width={150} priority className="mascot--float" />
        </header>

        {grouped.map((g) => (
          <section key={g.id} id={g.id} className="orgs-group" aria-labelledby={`${g.id}-h`}>
            <h2 id={`${g.id}-h`}>{g.title}</h2>
            <p className="orgs-group-sub">{g.sub}</p>
            <div className="hp-grid">
              {g.list.map((p) => (
                <PartnerCard key={p.name} p={p} />
              ))}
            </div>
          </section>
        ))}

        <aside className="orgs-submit">
          <div>
            <h2>Run a student organization?</h2>
            <p>Tell us about it and we'll add it here so students can find you.</p>
          </div>
          <a href={mailto("Add my organization")} className={buttonClass("primary", "lg")}>
            Submit your organization <ArrowRight size={18} aria-hidden="true" />
          </a>
        </aside>
      </main>
      <SiteFooter />
    </>
  );
}
