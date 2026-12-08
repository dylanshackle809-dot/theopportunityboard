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

function Placeholder({ note }: { note?: string }) {
  return (
    <div className="globe-placeholder" aria-hidden={note ? undefined : true}>
      <span className="globe-placeholder-ball" />
      {note && <p>{note}</p>}
    </div>
  );
}

/**
 * The globe, safe to render anywhere. On the server and until it scrolls into
 * view it is a still blue ball; then the real map loads. Without WebGL2 it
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
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState("load");
        io.disconnect();
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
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
          {/* The ball stays until the real globe has drawn, then fades (CSS). */}
          <Placeholder />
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
