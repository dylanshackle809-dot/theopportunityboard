import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown } from "lucide-react";
import { schoolById } from "@/lib/schools";
import { themeLabels, type Profile, type ThemeId } from "@/lib/profiles";
import { initials } from "@/lib/utils";

/**
 * Circular school badge. Renders the school's short label, upgrading to its
 * `logo` image only once the file is probed client-side — a school without a
 * logo (or whose file isn't in public/schools/ yet) keeps the label fallback.
 */
export function SchoolCrest({ id, large = false }: { id: string; large?: boolean }) {
  const school = schoolById[id];
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    setSrc(null);
    const logo = schoolById[id]?.logo;
    if (!logo) return;
    // Ignore a probe that finishes after the id changed or the crest unmounted.
    let live = true;
    const img = new Image();
    img.onload = () => live && setSrc(logo);
    img.src = logo;
    return () => {
      live = false;
    };
  }, [id]);

  if (!school) return null;
  return (
    <span className={`pf-crest ${large ? "pf-crest--lg" : ""}`} title={school.name}>
      {src ? (
        <img src={src} alt={school.name} />
      ) : (
        <>
          <span aria-hidden="true">{school.short}</span>
          <span className="sr-only">{school.name}</span>
        </>
      )}
    </span>
  );
}

/** Solid avatar colours per theme, all with white text at 4.5:1 or better. */
const THEME_COLOR: Record<ThemeId, string> = {
  stem: "#2457ff",
  leadership: "#6a3bf0",
  service: "#0a7f58",
  arts: "#be185d",
  athletics: "#dc2f26",
  entrepreneurship: "#0e7490",
};

/**
 * Circular student avatar. Shows the submitted photo once the file is probed
 * client-side. Without one, white initials on the colour of the student's
 * first theme, with a small pushpin so it reads as a pinned card on purpose.
 * Never a broken-image icon, never a stand-in face.
 */
export function ProfileAvatar({
  name,
  photo,
  theme,
}: {
  name: string;
  photo?: string;
  theme?: ThemeId;
}) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    setSrc(null);
    if (!photo) return;
    let live = true;
    const img = new Image();
    img.onload = () => live && setSrc(photo);
    img.src = photo;
    return () => {
      live = false;
    };
  }, [photo]);

  if (src) {
    return (
      <span className="pf-avatar pf-avatar--photo">
        <img className="pf-avatar-img" src={src} alt="" />
      </span>
    );
  }
  return (
    <span
      className="pf-avatar pf-avatar--initials"
      style={{ background: THEME_COLOR[theme ?? "stem"] }}
    >
      <span aria-hidden="true">{initials(name)}</span>
    </span>
  );
}

/** A row of school logos with a "+N" overflow bubble. */
export function CrestRow({
  ids,
  max = 4,
  large = false,
}: {
  ids: string[];
  max?: number;
  large?: boolean;
}) {
  const shown = ids.slice(0, max);
  const extra = ids.length - shown.length;
  return (
    <span className="pf-crests">
      {shown.map((id) => (
        <SchoolCrest key={id} id={id} large={large} />
      ))}
      {extra > 0 && (
        <span
          className={`pf-crest pf-crest-more ${large ? "pf-crest--lg" : ""}`}
          title={`${extra} more`}
        >
          +{extra}
        </span>
      )}
    </span>
  );
}

/** Small theme pills. */
export function ThemeChips({ themes }: { themes: ThemeId[] }) {
  return (
    <span className="pf-chips">
      {themes.map((t) => (
        <span key={t} className="pf-chip">
          {themeLabels[t]}
        </span>
      ))}
    </span>
  );
}

/**
 * One row in the profiles directory. Collapsed it is a short line (avatar,
 * name, major, school logos); opened in place it shows roles, themes, every
 * school by name and a link to the full profile.
 */
export function ProfileCard({
  p,
  open,
  onToggle,
}: {
  p: Profile;
  open: boolean;
  onToggle: () => void;
}) {
  const panelId = `pf-more-${p.id}`;
  return (
    <article className={`pf-card ${open ? "is-open" : ""}`}>
      <button
        type="button"
        className="pf-card-head"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <ProfileAvatar name={p.name} photo={p.photo} theme={p.themes[0]} />
        <span className="pf-card-body">
          <span className="pf-name">{p.name}</span>
          <span className="pf-major">
            {p.major}
            {p.gradYear ? ` · Class of ${p.gradYear}` : ""}
          </span>
        </span>
        <CrestRow ids={p.acceptedSchoolIds} />
        <ChevronDown className="pf-card-chev" size={18} aria-hidden="true" />
      </button>
      <div className="pf-card-more" id={panelId} inert={!open}>
        <div className="pf-card-more-inner">
          {p.extracurriculars.length > 0 && (
            <ul className="pf-card-roles">
              {p.extracurriculars.slice(0, 3).map((e) => (
                <li key={`${e.role}-${e.org}`}>
                  <strong>{e.role}</strong> @ {e.org}
                </li>
              ))}
            </ul>
          )}
          <ThemeChips themes={p.themes} />
          {p.acceptedSchoolIds.length > 0 && (
            <div className="pf-card-schools">
              <span className="pf-card-schools-label">Admitted to</span>
              <ul>
                {p.acceptedSchoolIds.map((id) => (
                  <li key={id}>
                    <SchoolCrest id={id} />
                    {schoolById[id]?.name}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Link to="/profiles/$id" params={{ id: p.id }} className="pf-card-link">
            See full profile <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
