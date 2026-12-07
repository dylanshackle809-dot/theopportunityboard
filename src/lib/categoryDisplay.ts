import { categories } from "@/lib/opportunities";

/* One category palette for the whole site, built from the brand colours.
   `color` is text/icon on `soft` (all pairs pass 4.5:1). The list cards, the
   detail page and any future map pins all read from here. */
export const categoryConfig: Record<string, { color: string; soft: string }> = {
  scholarships: { color: "#1e4fa3", soft: "#e6ecf6" }, // brand blue
  volunteering: { color: "#2f6b4f", soft: "#e4f0e9" }, // green
  competitions: { color: "#8a6a00", soft: "#fbf0cc" }, // brand yellow (dark text)
  internships: { color: "#111111", soft: "#ece6da" }, // ink
  "summer-programs": { color: "#b52c21", soft: "#fbe5e2" }, // brand red
  grants: { color: "#6b4fa0", soft: "#eee8f7" }, // violet
};

export const categoryNameById: Record<string, string> = Object.fromEntries(
  categories.map((c) => [c.id, c.name]),
);
