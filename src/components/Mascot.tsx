/**
 * Pip and the pin friends, drawn in FigCraft (theoppboard/mascot/pip-cast.figcraft)
 * and exported to public/mascot/. Full-body art is 240 x 264; the head is square.
 */
export type MascotName =
  | "pip-idle"
  | "pip-wave"
  | "pip-point"
  | "pip-think"
  | "pip-cheer"
  | "pip-hold"
  | "pip-magnifier"
  | "pip-head"
  | "friend-blue-mic"
  | "friend-yellow-flag"
  | "friend-ink-cap"
  | "map-pin";

const RATIO: Partial<Record<MascotName, number>> = {
  "pip-head": 1,
  "map-pin": 64 / 48,
  "pip-magnifier": 264 / 256,
  "friend-yellow-flag": 264 / 252,
};

export function Mascot({
  name,
  width = 120,
  alt = "",
  className,
  priority = false,
}: {
  name: MascotName;
  width?: number;
  /** Leave empty for decoration (most uses); screen readers then skip it. */
  alt?: string;
  className?: string;
  priority?: boolean;
}) {
  const height = Math.round(width * (RATIO[name] ?? 264 / 240));
  return (
    <img
      src={`/mascot/${name}.svg`}
      width={width}
      height={height}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      className={["mascot", className].filter(Boolean).join(" ")}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
    />
  );
}
