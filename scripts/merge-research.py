"""Merge opportunities-research-*.json into src/lib/worldListings.ts and new-opportunities.md.

Run from the repo root:  python3 scripts/merge-research.py
Ids start after the last hand-written listing (366) and follow the order below.
"""
import json, glob, re, datetime

FILES = ["us-scholarships", "us-summer", "us-competitions", "us-local", "online",
         "global-service", "uk-ireland", "europe", "asia", "south",
         # Second pass. East Asia is last so ids already issued never move.
         "r2-europe-west", "r2-europe-other", "r2-uk-ireland", "r2-asia-middle-east", "r2-latam",
         "r2-africa-oceania", "r2-us-retry", "r2-us-more", "r2-global", "r2-east-asia"]
FIRST_ID = 367

# Duplicates of existing listings or of each other, and entries that failed review.
DROP = {
    "Yale Young Global Scholars (YYGS)",               # already listed
    "Young Poets Contest (Young Poets World)",         # small, unverified organiser
    "Aviation Challenge Mach III (U.S. Space & Rocket Center)",  # same camp as Advanced Space Academy
    "U.S. Advanced Cyber Academy (Space Camp)",
    # Second pass: duplicates, guessed dates, and contests students can only enter through a national team.
    "YoungArts National Competition",
    "Brookhaven National Laboratory High School Research Program (HSRP)",
    "Astro Pi Mission Zero",
    "CMU-Q Summer College Preview Program (SCPP)",
    "Khalifa University Ektashif STEM Camp",
    "International Mathematical Olympiad (IMO) 2027",
    "International Linguistics Olympiad (IOL) 2027",
    "International Olympiad in Informatics (IOI) 2027",
    "International Biology Olympiad (IBO) 2027",
    "International Young Physicists' Tournament (IYPT) 2027",
    "International Olympiad in Artificial Intelligence (IOAI) 2027",
    "Caribbean STEM Olympiads (CSO)",
    "Campamento Latinoamericano de Ciencia (CampLat)",
}
# (file, name) pairs dropped where the other file holds the better copy.
DROP_IN = {("online", "Foyle Young Poets of the Year Award"),
           ("us-competitions", "Stanford Institutes of Medicine Summer Research Program")}
FIX = {
    "Technion Ignite: International High School Summer Program": {
        "amount": "Paid program (see the Technion site for 2027 fees)",
        "description": "An English-language summer program at the Technion for international high school students with a strong science and engineering background. Participants build entrepreneurial skills and learn about current research in science and technology.",
    },
    "MITES Summer (MIT)": {"deadline": "Est. Feb 2027 (not yet announced)"},
    "Boston University High School Honors": {"deadline": "Est. Mar 2027 (not yet announced)"},
    "Regeneron Science Talent Search": {
        "international": False,
        "eligibility": "High school seniors in the US or its territories, or US citizens studying abroad, submitting an original research project",
    },
    "International Children's Peace Prize (KidsRights)": {"region": ["International"]},
}
REGION_ORDER = ["USA", "Canada", "Europe", "Asia", "Oceania", "Africa", "LatinAmerica", "International", "Remote"]
REGION_NAME = {"USA": "United States", "Canada": "Canada", "Europe": "UK, Ireland & Europe", "Asia": "Asia & Middle East",
               "Oceania": "Australia & New Zealand", "Africa": "Africa", "LatinAmerica": "Latin America",
               "International": "Open worldwide", "Remote": "Online"}

MON = r"(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)"
SEASON = r"(?:Spring|Summer|Fall|Winter)"


def norm_deadline(s):
    """Deadline labels without em-dashes: 'Est. 2027 — Oct 16' -> 'Est. Oct 16, 2027'."""
    m = re.fullmatch(r"Est\.\s*(\d{4}) — (.+)", s)
    if not m:
        m2 = re.fullmatch(r"Est\. — (.+)", s)
        return f"Est. {m2.group(1)}" if m2 else s.replace(" — ", ", ")
    y, rest = m.groups()
    core, note = rest, ""
    mp = re.fullmatch(r"(.*?)( \([^)]*\))", rest)
    if mp:
        core, note = mp.groups()
    if re.search(r"\d{4}", core):
        return f"Est. {rest[0].upper()}{rest[1:]}"
    if re.match(rf"(?:(?:Early|Late|Mid)[ -])?{MON}\b", core):
        sep = ", " if re.search(r"\d", core) else " "
        return f"Est. {core}{sep}{y}{note}"
    if re.fullmatch(rf"{SEASON}(?:/{SEASON})?", core):
        return f"Est. {core} {y}{note}"
    keep = re.match(r"[A-Z]{2}", rest)
    return f"Est. {y}, {rest if keep else rest[0].lower() + rest[1:]}"


entries = []
for f in FILES:
    try:
        data = json.load(open(f"opportunities-research-{f}.json"))
    except FileNotFoundError:
        continue
    for e in data:
        if e["name"] in DROP or (f, e["name"]) in DROP_IN:
            continue
        e.update(FIX.get(e["name"], {}))
        e["deadline"] = norm_deadline(e["deadline"])
        for k in ("description", "eligibility"):
            if isinstance(e.get(k), str):
                e[k] = e[k].replace(" — ", ", ")
        assert re.fullmatch(r"\d{4}-\d\d-\d\d", e["deadlineSort"]), e["name"]
        assert e["deadlineStatus"] in ("open", "est", "closed")
        assert e["difficulty"] in ("Easy", "Moderate", "Competitive")
        assert e["region"], e["name"]
        entries.append(e)

seen = set()
out = []
for e in entries:
    key = re.sub(r"[^a-z0-9]", "", e["name"].lower())
    if key in seen:
        continue
    seen.add(key)
    out.append(e)

KEYS = ["name", "category", "description", "amount", "deadline", "deadlineStatus", "deadlineSort",
        "eligibility", "difficulty", "international", "region", "link", "stem", "gradeLevels",
        "timeCommitment", "compensated"]
lines = ['import type { Opportunity } from "./opportunities";', "",
         "// Generated by scripts/merge-research.py from the research files. Edit there, not here.",
         "export const worldListings: Opportunity[] = ["]
for i, e in enumerate(out):
    o = {"id": FIRST_ID + i, **{k: e[k] for k in KEYS}, "isNew": True}
    if e.get("place"):
        p = e["place"]
        o["place"] = {"name": p["name"], "lat": round(float(p["lat"]), 4), "lng": round(float(p["lng"]), 4)}
    lines.append("  " + json.dumps(o, ensure_ascii=False) + ",")
lines.append("];")
open("src/lib/worldListings.ts", "w").write("\n".join(lines) + "\n")

md = [f"# New opportunities ({len(out)})", "",
      f"Collected {datetime.date.today():%B %-d, %Y} from each program's official page. "
      "\"Est.\" deadlines are estimates from the last cycle; check the link before relying on them.", ""]
def primary(e):
    return min((REGION_ORDER.index(r) for r in e["region"] if r in REGION_ORDER), default=len(REGION_ORDER))
for ri, code in enumerate(REGION_ORDER):
    group = [(i, e) for i, e in enumerate(out) if primary(e) == ri]
    if not group:
        continue
    md += [f"## {REGION_NAME[code]} ({len(group)})", ""]
    for i, e in sorted(group, key=lambda t: t[1]["name"].lower()):
        md += [f"### {e['name']}",
               f"- **Type:** {e['category'].replace('-', ' ')} · **Value:** {e['amount']}",
               f"- **Deadline:** {e['deadline']}",
               f"- **Who can apply:** {e['eligibility']}",
               f"- **Where:** {e['place']['name'] if e.get('place') else ', '.join(REGION_NAME.get(r, r) for r in e['region'])}"
               + (" · open to international students" if e["international"] else ""),
               f"- **Link:** {e['link']}", ""]
open("new-opportunities.md", "w").write("\n".join(md))
print(len(out), "entries;", sum(1 for e in out if e.get("place")), "with a place")

import subprocess
subprocess.run(["bunx", "prettier", "--write", "src/lib/worldListings.ts", "new-opportunities.md"], check=True, capture_output=True)
