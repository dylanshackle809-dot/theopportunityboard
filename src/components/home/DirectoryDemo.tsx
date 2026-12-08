import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { MapPin } from "lucide-react";

/** Three filter states, each with its own pins (as % positions on the ball) and a card. */
const STATES = [
  {
    chip: "All",
    pins: [
      [30, 38, "var(--brand-blue)"],
      [44, 30, "var(--brand-red)"],
      [58, 44, "var(--brand-purple)"],
      [66, 36, "var(--brand-green)"],
      [38, 56, "var(--brand-red)"],
      [72, 54, "var(--brand-blue)"],
    ],
    title: "356 opportunities",
    place: "108 on the globe",
  },
  {
    chip: "Summer programs",
    pins: [
      [30, 38, "var(--brand-red)"],
      [62, 42, "var(--brand-red)"],
      [70, 52, "var(--brand-red)"],
    ],
    title: "UBC Future Global Leaders",
    place: "UBC, Vancouver",
  },
  {
    chip: "Volunteering",
    pins: [
      [34, 44, "var(--brand-green)"],
      [64, 40, "var(--brand-green)"],
    ],
    title: "SickKids Summer Volunteer Program",
    place: "SickKids, Toronto",
  },
] as const;

/**
 * A short loop showing the directory: a filter flips, pins drop on the globe,
 * the matching card slides in. Runs only while on screen.
 */
export function DirectoryDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => setI((x) => (x + 1) % STATES.length), 2600);
    return () => clearInterval(id);
  }, [inView, reduce]);

  const s = STATES[i];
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
        <span className="demo-globe-land" />
        {s.pins.map(([x, y, color], n) => (
          <span
            key={`${i}-${n}`}
            className="demo-pin"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              background: color,
              animationDelay: `${n * 90}ms`,
            }}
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
