import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import type { GlobeProps } from "./types";

// The map library is large and browser-only, so it lives in its own chunk
// and is fetched only when a globe is about to be seen.
const GlobeMap = lazy(() => import("./GlobeMap"));

function hasWebGL2() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

class Boundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { broken: boolean }
> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    return this.state.broken ? this.props.fallback : this.props.children;
  }
}

function Placeholder({ note, snapshot }: { note?: string; snapshot?: "hero" | "dir" }) {
  return (
    <div className="globe-placeholder" aria-hidden={note ? undefined : true}>
      {snapshot === "dir" ? (
        // The directory globe's starting view, drawn square; it is centred and
        // sized to the panel's shorter side, as the live map's globe is.
        // Measured: no labels below a ~415px globe, continent names to ~500px,
        // country names above. Under 960px the panel is the page's width.
        <picture>
          <source media="(max-width: 464px)" srcSet="/globe-dir-small.webp" />
          <source
            media="(max-width: 549px), (min-width: 961px) and (max-width: 1054px)"
            srcSet="/globe-dir-mid.webp"
          />
          <img
            className="globe-snapshot globe-snapshot--dir"
            src="/globe-dir-wide.webp"
            alt=""
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      ) : snapshot === "hero" ? (
        // A picture of the hero globe's first frame (scripts/snapshot-globe.cjs),
        // so the globe shows at first paint; the live map fades in over it.
        // Picked by screen width, not pixel density: the map shows more labels
        // as the globe gets bigger, so each picture matches what the map draws.
        <picture>
          {/* Measured: no labels below ~470px wide, continent names to ~1105px,
              country names above (the globe's size follows the page width). */}
          <source media="(max-width: 469px)" srcSet="/globe-hero-phone.webp" />
          <source media="(max-width: 1104px)" srcSet="/globe-hero-tablet.webp" />
          <img
            className="globe-snapshot"
            src="/globe-hero-desktop.webp"
            alt=""
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      ) : (
        <span className="globe-placeholder-ball" />
      )}
      {note && <p>{note}</p>}
    </div>
  );
}

/**
 * The globe, safe to render anywhere. On the server and until it scrolls into
 * view it is a picture of the globe's starting view (or a still blue ball when
 * the page opens on a filtered view);
 * then the real map loads. Without WebGL2 it
 * stays a ball with a short note, and the page's other filters still work.
 */
export function Globe(props: GlobeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "load" | "unsupported">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!hasWebGL2()) {
      setState("unsupported");
      return;
    }
    // The map chunk is ~580 KB gzipped. Start it only once the page itself has
    // loaded and the browser is idle, so it never competes with the page's own
    // scripts, fonts and images for the first paint.
    let cancelIdle = () => {};
    const loadWhenIdle = () => {
      // Safari has no requestIdleCallback; a short timeout stands in.
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(() => setState("load"), { timeout: 1500 });
        cancelIdle = () => window.cancelIdleCallback(id);
      } else {
        const id = setTimeout(() => setState("load"), 200);
        cancelIdle = () => clearTimeout(id);
      }
    };
    const onPageLoad = () => loadWhenIdle();
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        if (document.readyState === "complete") loadWhenIdle();
        else window.addEventListener("load", onPageLoad, { once: true });
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.removeEventListener("load", onPageLoad);
      cancelIdle();
    };
  }, []);

  const unsupported = (
    <Placeholder note="The globe needs a newer browser. Use the province filter instead." />
  );
  return (
    <div ref={ref} className={`globe-slot globe-slot--${props.variant ?? "full"}`}>
      {state === "unsupported" ? (
        unsupported
      ) : (
        <>
          {/* The ball (or the hero's snapshot) stays until the real globe has drawn, then fades (CSS). */}
          <Placeholder
            snapshot={
              props.variant === "hero"
                ? "hero"
                : (props.where ?? "all") === "all"
                  ? "dir" // a picture only of the starting view; a filtered view keeps the ball
                  : undefined
            }
          />
          {state === "load" && (
            <Boundary fallback={unsupported}>
              <Suspense fallback={null}>
                <GlobeMap {...props} />
              </Suspense>
            </Boundary>
          )}
        </>
      )}
    </div>
  );
}
