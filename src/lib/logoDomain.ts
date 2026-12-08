/** The domain an opportunity's logo is filed under: its link's host, minus "www.". */
export function logoDomain(o: { link: string }): string {
  try {
    return new URL(o.link).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

/** First letters of the first two significant words, e.g. "Loran Award" → "LA". */
export function monogram(name: string): string {
  const words = name
    .replace(/\(.*?\)/g, "")
    .split(/[\s\-–—/&]+/)
    .filter((w) => /^[A-Za-z0-9]/.test(w) && !/^(the|of|for|and|a|an|in|on|at)$/i.test(w));
  return words
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}
