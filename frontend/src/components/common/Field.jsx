export default function Field({ label, error, children, htmlFor }) {
  return (
    <div className="field">
      {label && <label htmlFor={htmlFor}>{label}</label>}
      {children}
      {error && <div className="field-error">{error}</div>}
    </div>
  );
}
