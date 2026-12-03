import { useId } from "react";

export function Input({ label, id, error, ...props }) {
  // Gera um id automático se não vier — corrige a11y do label ↔ input
  const idGerado = useId();
  const idFinal = id || props.name || idGerado;

  return (
    <div className="input-group">
      {label && (
        <label htmlFor={idFinal} className="input-label">
          {label}
        </label>
      )}
      <input id={idFinal} className="input-field" {...props} />
      {error && (
        <span
          style={{ color: "var(--color-danger-text)", fontSize: "0.75rem" }}
        >
          {error}
        </span>
      )}
    </div>
  );
}
