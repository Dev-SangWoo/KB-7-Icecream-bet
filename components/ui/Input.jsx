import { handDrawnTokens } from "../../lib/design/handDrawn";

export default function Input({ label, ...props }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <input className="input" style={{ borderRadius: handDrawnTokens.radius.wobblySm }} {...props} />
    </label>
  );
}
