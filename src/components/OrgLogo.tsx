import type { CSSProperties } from "react";
import { LOGO_DOMAINS } from "@/lib/logos";
import { logoDomain, monogram } from "@/lib/logoDomain";
import { categoryConfig } from "@/lib/categoryDisplay";

/**
 * The organization's logo, read from /public/logos by the listing's link
 * domain. Listings without a saved logo get a monogram in their category colour.
 */
export function OrgLogo({
  o,
  size = "md",
}: {
  o: { name: string; link: string; category: string };
  size?: "md" | "lg";
}) {
  const domain = logoDomain(o);
  const cls = `org-logo org-logo--${size}`;
  if (domain && LOGO_DOMAINS.has(domain)) {
    return (
      <span className={cls} aria-hidden="true">
        <img
          src={`/logos/${domain}.webp`}
          alt=""
          width={96}
          height={96}
          loading="lazy"
          decoding="async"
        />
      </span>
    );
  }
  const cfg = categoryConfig[o.category];
  return (
    <span
      className={`${cls} org-logo--mono`}
      aria-hidden="true"
      style={{ "--cat": cfg?.color, "--cat-soft": cfg?.soft } as CSSProperties}
    >
      {monogram(o.name)}
    </span>
  );
}
