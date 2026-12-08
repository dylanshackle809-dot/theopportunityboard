import { clsx, type ClassValue } from "clsx";

/**
 * Joins class names. The site's own classes (opps-sheet, ss-sort-menu…) never
 * clash with the Tailwind utilities in components/ui, so tailwind-merge's
 * conflict resolution had nothing to do and only added ~20 KB gzipped to
 * every page that uses a Select, Sheet or Tabs.
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/** Up to two initials for an avatar, skipping articles ("The", "of"…). */
const ARTICLES = new Set(["the", "a", "an", "of", "and", "&"]);
export function initials(name: string): string {
  const words = name.split(/\s+/).filter((w) => w && !ARTICLES.has(w.toLowerCase()));
  const pick = (words.length ? words : name.split(/\s+/)).slice(0, 2);
  return pick.map((w) => w[0]?.toUpperCase() ?? "").join("") || name.slice(0, 2).toUpperCase();
}
