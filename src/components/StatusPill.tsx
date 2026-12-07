import { deadlineUrgency } from "@/lib/dates";

type DeadlineFields = Parameters<typeof deadlineUrgency>[0];

/** Open now / Closing soon / Rolling / Closed, from an opportunity's deadline fields. */
export function StatusPill({ opp, className }: { opp: DeadlineFields; className?: string }) {
  const { urgency, label } = deadlineUrgency(opp);
  return (
    <span
      className={["status-pill", `status-pill--${urgency}`, className].filter(Boolean).join(" ")}
    >
      <span className="status-pill-dot" aria-hidden="true" />
      {label}
    </span>
  );
}
