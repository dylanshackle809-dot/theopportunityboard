import { createFileRoute, Link } from "@tanstack/react-router";
import { pageMeta } from "@/lib/site";
import { Reveal } from "@/components/Reveal";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { PartnerDirectory } from "@/components/PartnerDirectory";

export const Route = createFileRoute("/partners")({
  head: () => ({
    meta: pageMeta({
      title: "Organizations",
      description:
        "Student-led and youth-serving organizations you can join, learn from or partner with.",
    }),
  }),
  component: PartnersPage,
});

function PartnersPage() {
  return (
    <>
      <SiteHeader />

      <main className="container">
        <section className="section partners-page" id="partners">
          <Reveal>
            <span className="section-label">Our Partners</span>
            <h1 className="section-h2">The organizations we work with</h1>
            <p className="partners-intro">
              Student-led organizations we partner with to bring you more opportunities — across BC,
              Canada, and around the world.
            </p>
          </Reveal>
          <Reveal>
            <PartnerDirectory />
          </Reveal>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
