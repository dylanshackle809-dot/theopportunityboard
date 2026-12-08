/**
 * The opportunity categories. Kept apart from the listings in opportunities.ts
 * so the footer and other shared UI can use them without pulling the whole
 * data file into every page's bundle.
 */
export const categories = [
  { id: "scholarships", name: "Scholarships" },
  { id: "volunteering", name: "Volunteering" },
  { id: "competitions", name: "Competitions" },
  { id: "internships", name: "Internships & Co-op" },
  { id: "summer-programs", name: "Summer Programs" },
  { id: "grants", name: "Grants & Funding" },
];
