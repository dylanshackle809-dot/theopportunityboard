import { Instagram, Linkedin, Facebook, Globe, MapPin } from "lucide-react";
import type { Partner } from "@/lib/partners";

/* lucide-react has no TikTok glyph — small inline brand mark. */
function TikTokIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.59c.27 0 .53.04.77.12v-3.2a5.8 5.8 0 0 0-.77-.05A5.79 5.79 0 1 0 15.65 15.4V9.01a7.35 7.35 0 0 0 4.35 1.41V7.3a4.28 4.28 0 0 1-3.4-1.48Z" />
    </svg>
  );
}

/* Build social links; empty handles are skipped by the caller. */
const igUrl = (h: string) => `https://instagram.com/${h.replace(/^@/, "")}`;
const ttUrl = (h: string) => `https://tiktok.com/@${h.replace(/^@/, "")}`;
const fbUrl = (h: string) => `https://facebook.com/${h.replace(/^@/, "")}`;
const siteUrl = (w: string) => (/^https?:\/\//.test(w) ? w : `https://${w}`);
// LinkedIn fields are org display names, not URLs — a search reliably lands right.
const liUrl = (n: string) =>
  `https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(n)}`;

export function PartnerCard({ p }: { p: Partner }) {
  const featured = p.region === "BC/Canada";
  return (
    <article className={`hp-card ${featured ? "hp-card--featured" : ""}`}>
      <div className="hp-head">
        <h3 className="hp-name">{p.name}</h3>
        <span className={`hp-region ${featured ? "hp-region--ca" : ""}`}>
          <MapPin size={11} strokeWidth={2} /> {p.location}
        </span>
      </div>
      <span className="hp-theme">{p.theme}</span>
      <p className="hp-desc">{p.description}</p>
      <div className="hp-opp">
        <span className="hp-opp-badge">{p.opportunityType}</span>
        <span className="hp-opp-text">{p.opportunity}</span>
      </div>
      <div className="hp-links">
        {p.instagram && (
          <a
            className="hp-social"
            href={igUrl(p.instagram)}
            target="_blank"
            rel="noreferrer"
            aria-label={`${p.name} on Instagram`}
          >
            <Instagram size={15} strokeWidth={1.9} />
          </a>
        )}
        {p.tiktok && (
          <a
            className="hp-social"
            href={ttUrl(p.tiktok)}
            target="_blank"
            rel="noreferrer"
            aria-label={`${p.name} on TikTok`}
          >
            <TikTokIcon size={15} />
          </a>
        )}
        {p.linkedin && (
          <a
            className="hp-social"
            href={liUrl(p.linkedin)}
            target="_blank"
            rel="noreferrer"
            aria-label={`${p.name} on LinkedIn`}
          >
            <Linkedin size={15} strokeWidth={1.9} />
          </a>
        )}
        {p.facebook && (
          <a
            className="hp-social"
            href={fbUrl(p.facebook)}
            target="_blank"
            rel="noreferrer"
            aria-label={`${p.name} on Facebook`}
          >
            <Facebook size={15} strokeWidth={1.9} />
          </a>
        )}
        {p.website && (
          <a
            className="hp-social hp-social--site"
            href={siteUrl(p.website)}
            target="_blank"
            rel="noreferrer"
            aria-label={`${p.name} website`}
          >
            <Globe size={15} strokeWidth={1.9} /> Website
          </a>
        )}
      </div>
    </article>
  );
}
