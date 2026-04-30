import { handDrawnTokens } from "../../lib/design/handDrawn";

export default function Button({
  children,
  className = "",
  variant = "primary",
  ...props
}) {
  const base = "btn";
  const variantClass = variant === "secondary" ? "btn-secondary" : "btn-primary";
  return (
    <button
      className={`${base} ${variantClass} ${className}`}
      style={{ borderRadius: handDrawnTokens.radius.wobblySm }}
      {...props}
    >
      {children}
    </button>
  );
}
