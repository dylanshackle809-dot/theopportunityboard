import { PROVINCES } from "@/lib/regions";
import type { RegionCode } from "@/lib/opportunities";

/* A tile map of Canada: one rounded square per province or territory, laid
   out roughly where it sits. Tiles read better than real borders at this size
   (PEI and Nova Scotia would be specks), and the data is only per province. */
const TILES: { code: RegionCode; col: number; row: number }[] = [
  { code: "YT", col: 0, row: 0 },
  { code: "NT", col: 1, row: 0 },
  { code: "NU", col: 2, row: 0 },
  { code: "NL", col: 6, row: 0 },
  { code: "BC", col: 0, row: 1 },
  { code: "AB", col: 1, row: 1 },
  { code: "SK", col: 2, row: 1 },
  { code: "MB", col: 3, row: 1 },
  { code: "ON", col: 4, row: 1 },
  { code: "QC", col: 5, row: 1 },
  { code: "PE", col: 6, row: 1 },
  { code: "NB", col: 5, row: 2 },
  { code: "NS", col: 6, row: 2 },
];

const SIZE = 60;
const GAP = 5;
const COLS = 7;
const STEP = SIZE + GAP;

const byCode = new Map(PROVINCES.map((p) => [p.code, p]));

export function ProvinceMap({
  counts,
  where,
  onPick,
  extras,
}: {
  /** Opportunities only for this province, keyed by region code. */
  counts: Partial<Record<RegionCode, number>>;
  /** The current "where" filter value. */
  where: string;
  onPick: (where: string) => void;
  /** Counts that aren't one province: Canada-wide, online, outside Canada. */
  extras: { canada: number; online: number; outside: number };
}) {
  const max = Math.max(1, ...Object.values(counts).map((n) => n ?? 0));
  return (
    <div className="pmap">
      <p className="pmap-h">Pick your province</p>
      <svg
        viewBox={`0 0 ${STEP * COLS - GAP} ${STEP * 3 + 14}`}
        role="group"
        aria-label="Map of Canada by province"
        className="pmap-svg"
      >
        {TILES.map((t) => {
          const prov = byCode.get(t.code)!;
          const n = counts[t.code] ?? 0;
          const active = where === prov.value;
          const x = t.col * STEP;
          const y = t.row * STEP + 14;
          const r = n ? 5 + Math.round((n / max) * 6) : 0;
          return (
            <g
              key={t.code}
              className={`pmap-tile ${active ? "is-active" : ""}`}
              role="button"
              tabIndex={0}
              aria-pressed={active}
              aria-label={`${prov.label}: ${n} just for this province`}
              onClick={() => onPick(active ? "all" : prov.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onPick(active ? "all" : prov.value);
                }
              }}
            >
              <rect x={x} y={y} width={SIZE} height={SIZE} rx={10} />
              <text x={x + 8} y={y + 22} className="pmap-code">
                {t.code}
              </text>
              {n > 0 && (
                <>
                  <line
                    x1={x + SIZE - 14}
                    y1={y + SIZE - 30}
                    x2={x + SIZE - 14}
                    y2={y + SIZE - 14}
                    className="pmap-needle"
                  />
                  <circle cx={x + SIZE - 14} cy={y + SIZE - 32} r={r} className="pmap-pin" />
                  <text x={x + 8} y={y + SIZE - 10} className="pmap-n">
                    {n}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
      <div className="pmap-extras">
        <button
          type="button"
          className={`pmap-chip ${where === "all" ? "is-active" : ""}`}
          aria-pressed={where === "all"}
          onClick={() => onPick("all")}
        >
          Anywhere
        </button>
        <button
          type="button"
          className={`pmap-chip ${where === "outside" ? "is-active" : ""}`}
          aria-pressed={where === "outside"}
          onClick={() => onPick(where === "outside" ? "all" : "outside")}
        >
          Outside Canada <span>{extras.outside}</span>
        </button>
      </div>
      <p className="pmap-note">
        Plus {extras.canada} open to all of Canada and {extras.online} you can do online. Those show
        for every province.
      </p>
    </div>
  );
}
