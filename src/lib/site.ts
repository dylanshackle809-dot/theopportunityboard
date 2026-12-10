/**
 * Brand constants and page meta. Every route's `head` reads from here, so a
 * rename or domain change happens in one place.
 */
export const SITE = {
  name: "The Opportunity Board",
  shortName: "Opportunity Board",
  tagline: "Find opportunities that fit you",
  description:
    "Scholarships, competitions, summer programs, internships, volunteering and grants for high school students, plus real profiles of admitted students to learn from. Every listing links to its official page, and estimated dates are marked.",
  url: "https://theopportunityboard.org",
  instagramHandle: "@theoppboard",
  instagramUrl: "https://www.instagram.com/theoppboard/",
  // TODO: swap for a theopportunityboard.org address once the domain is set up.
  email: "bcinitiativessociety@gmail.com",
  ogImage: "/og-image.png",
} as const;

/** Absolute URL for a site path (og:image and canonical links need one). */
export const absoluteUrl = (path: string) => new URL(path, SITE.url).toString();

/** mailto: link to the site inbox, with an optional subject. */
export const mailto = (subject?: string) =>
  `mailto:${SITE.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;

/**
 * Title, description and the matching Open Graph / Twitter tags for a page.
 * `title` is the page's own name; the site name is appended (the home page
 * passes none and gets the full site title).
 */
export function pageMeta({
  title,
  description = SITE.description,
}: { title?: string; description?: string } = {}) {
  const fullTitle = title ? `${title} | ${SITE.name}` : `${SITE.name}: ${SITE.tagline}`;
  return [
    { title: fullTitle },
    { name: "description", content: description },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
  ];
}
