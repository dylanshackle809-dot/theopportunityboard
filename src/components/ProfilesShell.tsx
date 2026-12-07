import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { schoolById } from "@/lib/schools";
import { themeLabels, type Profile, type ThemeId } from "@/lib/profiles";
import { initials, tintFor } from "@/components/PartnerDirectory";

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
    const img = new Image();
    img.onload = () => setSrc(logo);
    img.src = logo;
  }, [id]);

  if (!school) return null;
  return (
    <span className={`pf-crest ${large ? "pf-crest--lg" : ""}`} title={school.name}>
      {src ? (
        <img src={src} alt={school.name} />
      ) : (
        <span aria-label={school.name}>{school.short}</span>
      )}
    </span>
  );
}

/**
 * Circular student avatar. Shows the profile's submitted photo, but only once
 * the file is probed client-side (mirrors SchoolCrest) — a profile without a
 * photo, or whose file is missing/broken, keeps the initials tile. Never a
 * broken-image icon.
 */
export function ProfileAvatar({ name, photo }: { name: string; photo?: string }) {
  const tint = tintFor(name);
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    setSrc(null);
    if (!photo) return;
    const img = new Image();
    img.onload = () => setSrc(photo);
    img.src = photo;
  }, [photo]);

  return (
    <span className="pf-avatar" style={{ background: tint.bg, color: tint.color }}>
      {src ? (
        <img className="pf-avatar-img" src={src} alt={name} />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
    </span>
  );
}

/** Overlapping row of school crests with a "+N" overflow bubble. */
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

/** Small light-green theme pills. */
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

const rolesLine = (p: Profile) =>
  p.extracurriculars
    .slice(0, 2)
    .map((e) => `${e.role} @ ${e.org}`)
    .join(" | ");

/** One row in the profiles directory — avatar, name/major/roles, theme chips, crests. */
export function ProfileCard({ p, matched }: { p: Profile; matched?: boolean }) {
  return (
    <Link
      to="/profiles/$id"
      params={{ id: p.id }}
      className={`pf-card ${matched ? "pf-card--match" : ""}`}
      aria-label={`${p.name}, ${p.major}`}
    >
      <ProfileAvatar name={p.name} photo={p.photo} />
      <span className="pf-card-body">
        {matched && (
          <span className="pf-match-label">
            <Sparkles size={11} strokeWidth={2.2} /> Matched for you
          </span>
        )}
        <span className="pf-name">{p.name}</span>
        <span className="pf-major" style={{ display: "block" }}>
          {p.major}
          {p.gradYear ? ` · Class of ${p.gradYear}` : ""}
        </span>
        {p.extracurriculars.length > 0 && (
          <span className="pf-roles" style={{ display: "block" }}>
            {rolesLine(p)}
          </span>
        )}
        <ThemeChips themes={p.themes} />
      </span>
      <CrestRow ids={p.acceptedSchoolIds} />
    </Link>
  );
}
