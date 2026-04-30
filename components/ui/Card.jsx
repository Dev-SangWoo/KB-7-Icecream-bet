import { handDrawnTokens } from "../../lib/design/handDrawn";

export default function Card({ children, className = "", decoration = "none" }) {
  return (
    <section className={`card ${className}`} style={{ borderRadius: handDrawnTokens.radius.wobblyMd }}>
      {decoration === "tape" ? <span className="card-tape" aria-hidden="true" /> : null}
      {decoration === "tack" ? <span className="card-tack" aria-hidden="true" /> : null}
      {children}
    </section>
  );
}
