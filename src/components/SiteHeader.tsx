import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { buttonClass } from "@/components/Button";
import { SITE } from "@/lib/site";

const NAV = [
  { to: "/opportunities", label: "Opportunities" },
  { to: "/profiles", label: "Profiles" },
  { to: "/organizations", label: "Organizations" },
  { to: "/about", label: "About" },
] as const;

/** Where "Build my board" leads: the roadmap quiz. */
const CTA_TO = "/start" as const;

/** The one site header, used on every page. */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // The bar tightens and gains a shadow once the page has moved.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Mobile menu: Escape closes it (focus back on the toggle), a click outside
  // closes it, and Tab cycles inside it while it's open.
  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    menu?.querySelector<HTMLElement>("a, button")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !menu) return;
      const items = [toggleRef.current, ...menu.querySelectorAll<HTMLElement>("a, button")].filter(
        Boolean,
      ) as HTMLElement[];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menu?.contains(t) && !toggleRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="site-header-inner">
        <Link to="/" className="brand" aria-label={`${SITE.name}, home`}>
          <img src="/mascot/pip-head.svg" width={34} height={34} alt="" aria-hidden="true" />
          <span className="brand-name">{SITE.name}</span>
        </Link>

        <nav className="site-nav" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="site-nav-link"
              activeProps={{ className: "is-active", "aria-current": "page" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link to={CTA_TO} className={buttonClass("primary", "sm", "site-header-cta")}>
          Build my board
        </Link>

        <button
          ref={toggleRef}
          type="button"
          className={`menu-toggle ${open ? "is-open" : ""}`}
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-mobile-menu"
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <div
        id="site-mobile-menu"
        ref={menuRef}
        className={`site-mobile-menu ${open ? "is-open" : ""}`}
        hidden={!open}
      >
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="site-mobile-link"
            activeProps={{ className: "is-active", "aria-current": "page" }}
            onClick={close}
          >
            {item.label}
          </Link>
        ))}
        <Link to={CTA_TO} className={buttonClass("primary", "lg")} onClick={close}>
          Build my board
        </Link>
      </div>
    </header>
  );
}
