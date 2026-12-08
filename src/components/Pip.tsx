import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Pip and the pin friends as a live rig. The shapes come from the FigCraft
 * cast (theoppboard/mascot/pip-cast.figcraft), rebuilt as named parts so the
 * arms, eyes and body can move on their own. All motion is CSS (see
 * "Pip rig" in styles.css) and stops under prefers-reduced-motion.
 */
export type PipPose = "idle" | "wave" | "point" | "think" | "cheer" | "hold";
export type PipTone = "red" | "blue" | "yellow" | "ink";
export type PipProp = "magnifier" | "mic" | "flag" | "cap";

const TONES: Record<
  PipTone,
  {
    main: string;
    shade: string;
    limb: string;
    front: string;
    rim: string;
    eye: string;
    glint: string;
  }
> = {
  red: {
    main: "#E63B2E",
    shade: "#C22F24",
    limb: "#C22F24",
    front: "#A8261D",
    rim: "#EE6A5C",
    eye: "#111111",
    glint: "#FFFFFF",
  },
  blue: {
    main: "#2457FF",
    shade: "#1A3FD1",
    limb: "#1A3FD1",
    front: "#1432A8",
    rim: "#6E90FF",
    eye: "#111111",
    glint: "#FFFFFF",
  },
  yellow: {
    main: "#FFC61A",
    shade: "#E0A800",
    limb: "#C99400",
    front: "#A87A00",
    rim: "#FFE07A",
    eye: "#111111",
    glint: "#FFFFFF",
  },
  ink: {
    main: "#1B1F33",
    shade: "#0F1222",
    limb: "#3A4057",
    front: "#4A5170",
    rim: "#4A5170",
    eye: "#FFFFFF",
    glint: "#111111",
  },
};

const HAPPY_POSES: PipPose[] = ["wave", "cheer"];

export function Pip({
  pose = "idle",
  tone = "red",
  prop,
  width = 120,
  track = false,
  still = false,
  className,
  title,
}: {
  pose?: PipPose;
  tone?: PipTone;
  prop?: PipProp;
  width?: number;
  /** Eyes follow the pointer. Use on one hero mascot per page, not everywhere. */
  track?: boolean;
  /** No idle motion (small or repeated mascots). */
  still?: boolean;
  className?: string;
  /** Accessible name. Leave empty for decoration; screen readers then skip it. */
  title?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const t = TONES[tone];
  // A held prop needs the arm in front of the body.
  const effectivePose: PipPose = prop && prop !== "cap" ? "hold" : pose;
  const frontArm = effectivePose === "think" || effectivePose === "hold";
  const happy = HAPPY_POSES.includes(effectivePose);

  useEffect(() => {
    const el = ref.current;
    if (!track || !el) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.4);
        const d = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, d / 260);
        el.style.setProperty("--lx", ((dx / d) * reach).toFixed(3));
        el.style.setProperty("--ly", ((dy / d) * reach).toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, [track]);

  return (
    <svg
      ref={ref}
      viewBox="0 0 240 264"
      width={width}
      height={Math.round((width * 264) / 240)}
      role={title ? "img" : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
      className={["pip", `pip--${effectivePose}`, still ? "pip--still" : "", className]
        .filter(Boolean)
        .join(" ")}
      style={{ "--pip-limb": t.limb } as CSSProperties}
    >
      <ellipse className="pip-shadow" cx="126" cy="236" rx="56" ry="7" />
      <g className="pip-bob">
        <g className="pip-body">
          {/* Needle */}
          <path d="M74.6 148.3 85.4 155.7 35.9 226.1 21.2 237.8 26.9 219.9Z" fill="#B9BCC8" />
          <path d="M78 162 37 219" stroke="#E6E8EF" strokeWidth="3" strokeLinecap="round" />

          {/* Arms hang from the shoulders; poses rotate them (CSS). */}
          <g className="pip-arm pip-arm--l">
            <path
              d="M50 118C36.7 124.7 29.3 135.3 28 150"
              stroke={t.limb}
              strokeWidth="14"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="28" cy="152" r="10" fill={t.limb} />
          </g>
          {!frontArm && (
            <g className="pip-arm pip-arm--r">
              <path
                d="M206 118C219.3 124.7 226.7 135.3 228 150"
                stroke={t.limb}
                strokeWidth="14"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="228" cy="152" r="10" fill={t.limb} />
              {effectivePose === "point" && (
                <rect x="232" y="148" width="13" height="8" rx="4" fill={t.limb} />
              )}
            </g>
          )}

          {/* Legs and feet */}
          <g className="pip-leg pip-leg--l">
            <rect x="104" y="176" width="16" height="46" rx="8" fill={t.limb} />
            <ellipse cx="110" cy="221.5" rx="14" ry="7.5" fill="#111111" />
          </g>
          <g className="pip-leg pip-leg--r">
            <rect x="138" y="176" width="16" height="46" rx="8" fill={t.limb} />
            <ellipse cx="148" cy="221.5" rx="14" ry="7.5" fill="#111111" />
          </g>

          {/* Head */}
          <g className="pip-head">
            <circle cx="128" cy="108" r="84" fill={t.main} />
            <path
              d="M202 94c0-14.7-3.7-28.5-10.2-40.6C204.4 68.1 212 87.100 212 108c0 46.400-37.600 84-84 84-25.500 0-48.400-11.400-63.800-29.300C78.600 173.600 96.600 180 116 180c47.500 0 86-38.500 86-86Z"
              fill={t.shade}
            />
            <ellipse cx="90" cy="57" rx="20" ry="15" fill="#FFFFFF" opacity="0.88" />
            <circle cx="121" cy="45" r="5" fill="#FFFFFF" opacity="0.88" />
            <path
              d="M202.500 128C196.500 151.300 180 170.400 158 180"
              stroke={t.rim}
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />

            <g className="pip-face">
              <g className="pip-eye">
                <ellipse cx="110" cy="104" rx="11" ry="15" fill={t.eye} />
                <circle cx="109.500" cy="96.500" r="3.500" fill={t.glint} />
              </g>
              <g className="pip-eye">
                <ellipse cx="150" cy="104" rx="11" ry="15" fill={t.eye} />
                <circle cx="149.500" cy="96.500" r="3.500" fill={t.glint} />
              </g>
              <ellipse cx="93" cy="132" rx="13" ry="8" fill="#FF8A80" />
              <ellipse cx="167" cy="132" rx="13" ry="8" fill="#FF8A80" />
              {happy ? (
                <>
                  <path d="M116 128h28c0 13.300-4.700 20-14 20s-14-6.700-14-20Z" fill={t.eye} />
                  <ellipse cx="130" cy="142" rx="7" ry="4" fill="#FF8A80" />
                </>
              ) : (
                <path
                  d="M118 132c8 9.300 16 9.300 24 0"
                  stroke={t.eye}
                  strokeWidth="7"
                  strokeLinecap="round"
                  fill="none"
                />
              )}
            </g>
          </g>

          {prop === "cap" && (
            <g className="pip-cap">
              <path d="M108 16h40v12a8 8 0 0 1-8 8h-24a8 8 0 0 1-8-8Z" fill="#1A3FD1" />
              <path d="M88 16 128 2l40 14-40 14Z" fill="#2457FF" />
              <circle cx="128" cy="16" r="4" fill="#FFC61A" />
              <path
                d="M128 16l28 6v18"
                stroke="#FFC61A"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
              <rect x="152" y="38" width="8" height="12" rx="3" fill="#FFC61A" />
            </g>
          )}

          {/* Front arm for poses where the hand crosses the body. */}
          {effectivePose === "think" && (
            <g className="pip-front">
              <path
                d="M200 146c-10.700 17.300-25.300 22.700-44 16"
                stroke={t.front}
                strokeWidth="14"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="150" cy="160" r="10" fill={t.front} />
            </g>
          )}
          {effectivePose === "hold" && (
            <g className="pip-front">
              <path
                d="M202 140c4 17.300-1.300 28-16 32"
                stroke={t.front}
                strokeWidth="14"
                strokeLinecap="round"
                fill="none"
              />
              {prop === "magnifier" && (
                <g className="pip-prop">
                  <path
                    d="M208 148 182 172"
                    stroke="#111111"
                    strokeWidth="11"
                    strokeLinecap="round"
                  />
                  <circle cx="221" cy="131" r="21" fill="#DCE8F7" />
                  <circle
                    cx="221"
                    cy="131"
                    r="24.500"
                    stroke="#111111"
                    strokeWidth="7"
                    fill="none"
                  />
                  <path
                    d="M210 128c1.300-6 5-9.700 11-11"
                    stroke="#FFFFFF"
                    strokeWidth="4"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              )}
              {prop === "mic" && (
                <g className="pip-prop">
                  <rect x="175" y="154" width="14" height="36" rx="7" fill="#2A2A33" />
                  <rect x="162" y="146" width="40" height="10" rx="5" fill="#2A2A33" />
                  <rect x="164" y="110" width="36" height="40" rx="18" fill="#3B3B48" />
                  <rect x="171" y="122" width="22" height="3" rx="1.500" fill="#7A7A8C" />
                  <rect x="171" y="129" width="22" height="3" rx="1.500" fill="#7A7A8C" />
                  <rect x="171" y="136" width="22" height="3" rx="1.500" fill="#7A7A8C" />
                </g>
              )}
              {prop === "flag" && (
                <g className="pip-prop">
                  <path
                    d="M184 86l49 9c-5.300 4.700-5.300 9.700 0 15l-49 6Z"
                    fill="#2457FF"
                    className="pip-flag"
                  />
                  <circle cx="203" cy="100" r="6" fill="#FFFFFF" />
                  <path d="M182 84v88" stroke="#3F4558" strokeWidth="5" strokeLinecap="round" />
                </g>
              )}
              {prop === "cap" && (
                <g className="pip-prop">
                  <rect
                    x="152"
                    y="164"
                    width="60"
                    height="16"
                    rx="8"
                    fill="#FFFFFF"
                    stroke="#C9CEDA"
                    strokeWidth="1.500"
                  />
                  <rect x="176" y="161" width="9" height="22" rx="2" fill="#E63B2E" />
                </g>
              )}
              <ellipse cx="182.500" cy="173.500" rx="7.500" ry="6.500" fill={t.front} />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
