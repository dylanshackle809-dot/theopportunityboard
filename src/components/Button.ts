/**
 * One button style for the whole site. Returns a class string so it works on
 * a router <Link>, an <a> or a <button> alike:
 *   <Link to="/start" className={buttonClass()}>Build my board</Link>
 */
export type ButtonVariant = "primary" | "secondary" | "ghost" | "link";
export type ButtonSize = "sm" | "md" | "lg";

export function buttonClass(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  extra?: string,
) {
  return ["btn", `btn--${variant}`, `btn--${size}`, extra].filter(Boolean).join(" ");
}
