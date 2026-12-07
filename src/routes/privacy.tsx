import { createFileRoute, Link } from "@tanstack/react-router";
import { SITE, mailto, pageMeta } from "@/lib/site";
import { Reveal } from "@/components/Reveal";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: pageMeta({
      title: "Privacy",
      description:
        "What The Opportunity Board stores, where it is kept, and what it never collects.",
    }),
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <>
      <SiteHeader />

      <main className="container">
        <section className="section" id="privacy">
          <Reveal>
            <span className="section-label">Privacy</span>
            <h1 className="section-h2">Your privacy, in plain language</h1>
            <p className="partners-intro">
              {SITE.name} is a student-run project. We keep data collection to the minimum needed to
              run the site, we never sell it, and we don't use third-party ad tracking. Here's
              exactly what that means.
            </p>
          </Reveal>

          <Reveal>
            <div
              style={{
                maxWidth: "70ch",
                lineHeight: 1.65,
                marginTop: "1.5rem",
                display: "flex",
                flexDirection: "column",
                gap: "1.75rem",
              }}
            >
              <div>
                <h3 style={{ marginBottom: "0.5rem" }}>Opportunities you save and your board</h3>
                <p>
                  When you save an opportunity, it's stored <strong>in your own browser</strong>{" "}
                  using localStorage (under the key <code>tob_saved_opportunities</code>). This
                  never leaves your device and is never sent to a server. Your Build my board
                  answers are kept the same way, under <code>tob_roadmap</code>. Clearing your
                  browser data removes both.
                </p>
              </div>

              <div>
                <h3 style={{ marginBottom: "0.5rem" }}>Analytics</h3>
                <p>
                  We use <strong>Vercel Analytics</strong> to understand aggregate traffic, things
                  like how many people visit and which pages are popular. This is anonymized and
                  does not collect personal data or build a profile of you. We don't use advertising
                  cookies or third-party ad trackers.
                </p>
              </div>

              <div>
                <h3 style={{ marginBottom: "0.5rem" }}>What we don't do</h3>
                <p>
                  We don't sell or rent your data. We don't share it with advertisers. We don't
                  track you across other websites. Other than the anonymous analytics described
                  above, we don't collect personal information, no accounts, no email collection.
                </p>
              </div>

              <div>
                <h3 style={{ marginBottom: "0.5rem" }}>Questions or requests</h3>
                <p>
                  Have a question about your data or this policy? Email us at{" "}
                  <a href={mailto()}>{SITE.email}</a> and we'll take care of it.
                </p>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
