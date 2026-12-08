import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { MapPin } from "lucide-react";
import { PLACES, type PlaceKey } from "@/lib/places";

/*
 * The ball is public/home/globe.svg: an orthographic view centred on
 * 97°W 45°N, radius 99 in a 200 box. project() uses the same view, so pins
 * land on their real cities.
 */
const LNG0 = (-97 * Math.PI) / 180;
const LAT0 = (45 * Math.PI) / 180;
const R = 49.5; // radius as a % of the box

function project(key: PlaceKey) {
  const { lat, lng } = PLACES[key];
  const p = (lat * Math.PI) / 180;
  const l = (lng * Math.PI) / 180 - LNG0;
  const x = Math.cos(p) * Math.sin(l);
  const y = Math.cos(LAT0) * Math.sin(p) - Math.sin(LAT0) * Math.cos(p) * Math.cos(l);
  return { left: `${50 + R * x}%`, top: `${50 - R * y}%` };
}

/** Three filter states, each with real venues and the card that matches. */
const STATES: {
  chip: string;
  pins: [PlaceKey, string][];
  title: string;
  place: string;
}[] = [
  {
    chip: "All",
    pins: [
      ["ubc", "var(--brand-blue)"],
      ["calgary", "var(--brand-purple)"],
      ["uoft", "var(--brand-red)"],
      ["mcgill", "var(--brand-green)"],
      ["dalhousie", "var(--brand-blue)"],
      ["stanford", "var(--brand-red)"],
      ["mit", "var(--brand-purple)"],
    ],
    // Filled with the live counts (see DirectoryDemo's props).
    title: "",
    place: "",
  },
  {
    chip: "Summer programs",
    pins: [
      ["ubc", "var(--brand-red)"],
      ["queens", "var(--brand-red)"],
      ["mit", "var(--brand-red)"],
    ],
    title: "UBC Future Global Leaders",
    place: "UBC, Vancouver",
  },
  {
    chip: "Volunteering",
    pins: [
      ["sickKids", "var(--brand-green)"],
      ["uvic", "var(--brand-green)"],
      ["halifax", "var(--brand-green)"],
    ],
    title: "SickKids Summer Volunteer Program",
    place: "SickKids, Toronto",
  },
];

/**
 * A short loop showing the directory: a filter flips, pins drop on the globe,
 * the matching card slides in. Runs only while on screen.
 */
export function DirectoryDemo({ total, pinned }: { total: number; pinned: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => setI((x) => (x + 1) % STATES.length), 2600);
    return () => clearInterval(id);
  }, [inView, reduce]);

  const s =
    i === 0
      ? { ...STATES[0], title: `${total} opportunities`, place: `${pinned} on the globe` }
      : STATES[i];
  return (
    <div ref={ref} className="demo demo--dir" aria-hidden="true">
      <div className="demo-chips">
        {STATES.map((x, n) => (
          <span key={x.chip} className={`demo-chip ${n === i ? "is-on" : ""}`}>
            {x.chip}
          </span>
        ))}
      </div>
      <div className="demo-globe">
        {s.pins.map(([key, color], n) => (
          <span
            key={`${i}-${key}`}
            className="demo-pin"
            style={{ ...project(key), background: color, animationDelay: `${n * 90}ms` }}
          />
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={i}
          className="demo-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
        >
          <strong>{s.title}</strong>
          <small>
            <MapPin size={11} /> {s.place}
          </small>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
