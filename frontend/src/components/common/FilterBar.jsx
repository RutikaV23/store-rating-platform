import { useEffect, useRef, useState } from 'react';

export default function FilterBar({ fields, values, onChange }) {
  const [local, setLocal] = useState(values);
  const lastEmitted = useRef(JSON.stringify(values));

  useEffect(() => {
    const serialized = JSON.stringify(values);
    if (serialized !== lastEmitted.current) {
      setLocal(values);
      lastEmitted.current = serialized;
    }
  }, [values]);

  useEffect(() => {
    const serialized = JSON.stringify(local);
    if (serialized === lastEmitted.current) return;
    const timer = setTimeout(() => {
      lastEmitted.current = serialized;
      onChange(local);
    }, 300);
    return () => clearTimeout(timer);
  }, [local, onChange]);

  const handleChange = (name, value) => {
    setLocal((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="filters card">
      {fields.map((field) => (
        <div key={field.name} className="filter-field">
          {field.label && <label className="filter-label" htmlFor={`filter-${field.name}`}>{field.label}</label>}
          {field.type === 'select' ? (
            <select
              id={`filter-${field.name}`}
              value={local[field.name] ?? ''}
              onChange={(e) => handleChange(field.name, e.target.value)}
            >
              {(field.options || []).map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          ) : (
            <input
              id={`filter-${field.name}`}
              type={field.type || 'text'}
              placeholder={field.placeholder || ''}
              value={local[field.name] ?? ''}
              onChange={(e) => handleChange(field.name, e.target.value)}
            />
          )}
        </div>
      ))}
    </div>
  );
}
