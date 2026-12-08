import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, MapPin } from "lucide-react";
import { toast } from "sonner";
import { type Opportunity } from "@/lib/opportunities";
import { regionLabel } from "@/lib/regions";
import { categoryConfig, categoryNameById } from "@/lib/categoryDisplay";
import { deadlineUrgency } from "@/lib/dates";
import { useSavedOpportunities } from "@/hooks/useSavedOpportunities";
import { ShareButton } from "@/components/ShareButton";
import { StatusPill } from "@/components/StatusPill";
import { OrgLogo } from "@/components/OrgLogo";

/** One opportunity in the directory. The whole card is a single link to its page. */
export function OppCard({
  o,
  onHover,
  flash = false,
}: {
  o: Opportunity;
  /** Tells the page which card is under the pointer, so the globe can light its pin. */
  onHover?: (id: number | null) => void;
  /** Briefly ring the card after its pin was clicked. */
  flash?: boolean;
}) {
  const cfg = categoryConfig[o.category];
  const dl = deadlineUrgency(o);
  const { isSaved, toggle } = useSavedOpportunities();
  const saved = isSaved(o.id);

  const onToggleSave = () => {
    const nowSaved = toggle(o.id);
    toast(nowSaved ? "Saved" : "Removed", {
      description: nowSaved
        ? `${o.name} added to your saved list.`
        : `${o.name} removed from your saved list.`,
    });
  };

  return (
    <article
      id={`opp-${o.id}`}
      className={`ocard ${flash ? "is-flash" : ""}`}
      style={{ "--cat": cfg?.color, "--cat-soft": cfg?.soft } as CSSProperties}
      onPointerEnter={onHover && o.place ? () => onHover(o.id) : undefined}
      onPointerLeave={onHover && o.place ? () => onHover(null) : undefined}
      onFocus={onHover && o.place ? () => onHover(o.id) : undefined}
      onBlur={onHover && o.place ? () => onHover(null) : undefined}
    >
      <div className="ocard-top">
        <span className="ocard-cat">{categoryNameById[o.category] ?? o.category}</span>
        <StatusPill opp={o} />
        <div className="ocard-actions">
          <ShareButton path={`/opportunities/${o.id}`} title={o.name} text={o.description} />
          <button
            type="button"
            className={`save-btn ${saved ? "saved" : ""}`}
            onClick={onToggleSave}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${o.name} from saved` : `Save ${o.name}`}
            title={saved ? "Remove from saved" : "Save"}
          >
            <Heart size={16} strokeWidth={2} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>
      </div>
      <div className="ocard-head">
        <OrgLogo o={o} />
        <h3 className="ocard-title">
          <Link to="/opportunities/$id" params={{ id: String(o.id) }} className="ocard-link">
            {o.name}
          </Link>
        </h3>
      </div>
      <p className="ocard-desc">{o.description}</p>
      <p className="ocard-meta">
        <span className={dl.urgency === "soon" ? "ocard-due ocard-due--soon" : "ocard-due"}>
          {dl.line}
        </span>
        <span aria-hidden="true"> · </span>
        {o.amount}
      </p>
      <div className="ocard-tags">
        {o.place ? (
          <span className="ocard-tag ocard-tag--place">
            <MapPin size={12} aria-hidden="true" />
            {o.place.name}
          </span>
        ) : (
          <span className="ocard-tag">{regionLabel(o.region)}</span>
        )}
        {o.gradeLevels.slice(0, 2).map((g) => (
          <span className="ocard-tag" key={g}>
            {g}
          </span>
        ))}
        {o.stem && <span className="ocard-tag">STEM</span>}
      </div>
    </article>
  );
}
