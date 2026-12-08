import { Pip, type PipPose, type PipProp, type PipTone } from "@/components/Pip";

/**
 * Named mascots. Everything with a body is the live rig in Pip.tsx; the head
 * (logo) and the map pin are still flat files in public/mascot/.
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

const RIG: Partial<Record<MascotName, { pose?: PipPose; tone?: PipTone; prop?: PipProp }>> = {
  "pip-idle": { pose: "idle" },
  "pip-wave": { pose: "wave" },
  "pip-point": { pose: "point" },
  "pip-think": { pose: "think" },
  "pip-cheer": { pose: "cheer" },
  "pip-hold": { pose: "hold" },
  "pip-magnifier": { prop: "magnifier" },
  "friend-blue-mic": { tone: "blue", prop: "mic" },
  "friend-yellow-flag": { tone: "yellow", prop: "flag" },
  "friend-ink-cap": { tone: "ink", pose: "hold", prop: "cap" },
};

export function Mascot({
  name,
  width = 120,
  alt = "",
  className,
  track,
  still,
}: {
  name: MascotName;
  width?: number;
  /** Leave empty for decoration (most uses); screen readers then skip it. */
  alt?: string;
  className?: string;
  track?: boolean;
  still?: boolean;
  /** Kept so older call sites compile; the rig has nothing to preload. */
  priority?: boolean;
}) {
  const rig = RIG[name];
  if (rig) {
    return (
      <Pip {...rig} width={width} title={alt} className={className} track={track} still={still} />
    );
  }
  const height = name === "map-pin" ? Math.round((width * 64) / 48) : width;
  return (
    <img
      src={`/mascot/${name}.svg`}
      width={width}
      height={height}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      className={["mascot", className].filter(Boolean).join(" ")}
      decoding="async"
      draggable={false}
    />
  );
}
