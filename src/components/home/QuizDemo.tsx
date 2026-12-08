import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { Pip } from "@/components/Pip";

const OPTIONS = ["Science", "Tech and coding", "Health", "Business", "Writing", "Art and film"];
const PICKED = [1, 4]; // picked on ticks 1 and 2
const RESULTS = [
  { kind: "Do it online", title: "Technovation Girls", color: "var(--brand-blue)" },
  {
    kind: "Join an organization",
    title: "BC Junior Math Association",
    color: "var(--brand-yellow)",
  },
  { kind: "Near you", title: "Science World Future Science Leaders", color: "var(--brand-red)" },
];
const TICKS = 15;

/**
 * A short loop showing the quiz: two interests get picked, the board builds,
 * three picks are dealt. Drawn with real components, not a video. It only
 * runs while on screen, and under reduced motion it shows the last frame.
 */
export function QuizDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [t, setT] = useState(0);
  // The server can't know the motion setting, so the first client render must
  // match it (frame 0). Switch to the still last frame only after hydration,
  // or React throws the server HTML away and re-renders the whole page.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const reduce = hydrated && prefersReduced;

  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => setT((x) => (x + 1) % TICKS), 640);
    return () => clearInterval(id);
  }, [inView, reduce]);

  const tick = reduce ? 10 : t;
  const screen = tick < 4 ? "question" : tick < 6 ? "building" : "results";

  return (
    <div ref={ref} className="demo demo--quiz" aria-hidden="true">
      <AnimatePresence mode="wait" initial={false}>
        {screen === "question" && (
          <motion.div
            key="q"
            className="demo-screen"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.28 }}
          >
            <div className="demo-bar">
              <span style={{ width: `${12 + tick * 9}%` }} />
            </div>
            <p className="demo-h">What are you into?</p>
            <div className="demo-options">
              {OPTIONS.map((o, i) => {
                const on = PICKED.indexOf(i) > -1 && tick > PICKED.indexOf(i);
                return (
                  <span key={o} className={`demo-opt ${on ? "is-on" : ""}`}>
                    {o}
                    <i>{on && <Check size={10} strokeWidth={3.5} />}</i>
                  </span>
                );
              })}
            </div>
            <span className={`demo-next ${tick === 3 ? "is-pressed" : ""}`}>
              Next <ArrowRight size={13} />
            </span>
          </motion.div>
        )}
        {screen === "building" && (
          <motion.div
            key="b"
            className="demo-screen demo-screen--center"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.25 }}
          >
            <Pip pose="think" width={74} />
            <p className="demo-h">Building your board</p>
            <div className="demo-bar demo-bar--run">
              <span />
            </div>
          </motion.div>
        )}
        {screen === "results" && (
          <motion.div
            key="r"
            className="demo-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <p className="demo-h">We found 3 for you</p>
            <div className="demo-results">
              {RESULTS.map((r, i) => (
                <motion.div
                  key={r.title}
                  className="demo-pick"
                  style={{ borderTopColor: r.color }}
                  initial={reduce ? false : { opacity: 0, y: 26, rotate: i === 1 ? 0 : i ? 5 : -5 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  transition={{
                    delay: 0.12 + i * 0.22,
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                  }}
                >
                  <small>{r.kind}</small>
                  <strong>{r.title}</strong>
                  <span className="demo-why">
                    <b />
                    <b />
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
