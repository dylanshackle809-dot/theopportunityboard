/** The domain an opportunity's logo is filed under: its link's host, minus "www.". */
export function logoDomain(o: { link: string }): string {
  try {
    return new URL(o.link).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}
