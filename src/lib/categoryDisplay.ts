import { categories } from "@/lib/opportunities";

/* One category palette for the whole site, bright, one hue each.
   `color` is text/icon on `soft` (all pairs pass 4.5:1). The list cards, the
   detail page and any future map pins all read from here. */
export const categoryConfig: Record<string, { color: string; soft: string }> = {
  scholarships: { color: "#2457ff", soft: "#e9eeff" }, // blue
  volunteering: { color: "#0a7f58", soft: "#ddf7ec" }, // green
  competitions: { color: "#b45309", soft: "#ffedd5" }, // orange
  internships: { color: "#7c4dff", soft: "#efe9ff" }, // purple
  "summer-programs": { color: "#dc2f26", soft: "#ffe7e4" }, // Pip red
  grants: { color: "#0e7490", soft: "#d8f3fa" }, // teal
};

export const categoryNameById: Record<string, string> = Object.fromEntries(
  categories.map((c) => [c.id, c.name]),
);
