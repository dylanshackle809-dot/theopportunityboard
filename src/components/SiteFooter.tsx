import { Link } from "@tanstack/react-router";
import { Instagram, Mail } from "lucide-react";
import { categories } from "@/lib/categories";
import { SITE, mailto } from "@/lib/site";

/** The one site footer, used on every page. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <Link to="/" className="brand">
            <img src="/mascot/pip-head.svg" width={30} height={30} alt="" aria-hidden="true" />
            <span className="brand-name">{SITE.name}</span>
          </Link>
          <p className="footer-tag">
            Scholarships, competitions, programs and more for high school students. Every listing
            links to its official page, and new ones are posted on Instagram.
          </p>
          <div className="footer-social">
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${SITE.instagramHandle} on Instagram`}
            >
              <Instagram size={16} strokeWidth={1.8} />
            </a>
            <a href={mailto()} aria-label={`Email ${SITE.name}`}>
              <Mail size={16} strokeWidth={1.8} />
            </a>
          </div>
        </div>
        <div>
          <div className="footer-head">Explore</div>
          <div className="footer-links">
            <Link to="/opportunities">Opportunities</Link>
            <Link to="/profiles">Profiles</Link>
            <Link to="/organizations">Organizations</Link>
            <Link to="/start">Build my board</Link>
          </div>
        </div>
        <div>
          <div className="footer-head">Categories</div>
          <div className="footer-links">
            {categories.slice(0, 4).map((c) => (
              <Link key={c.id} to="/opportunities" search={{ category: c.id }}>
                {c.name}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <div className="footer-head">Get in touch</div>
          <div className="footer-links">
            <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer">
              Follow {SITE.instagramHandle}
            </a>
            <a href={mailto("Suggest an opportunity")}>Suggest an opportunity</a>
            <a href={mailto("Report an issue")}>Report an issue</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {SITE.name}
        </span>
        <span className="footer-legal">
          <Link to="/privacy">Privacy</Link>
          <Link to="/about">About</Link>
        </span>
      </div>
    </footer>
  );
}
