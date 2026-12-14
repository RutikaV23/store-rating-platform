export default function StarRating({ value = 0, onChange, readOnly = false, max = 5 }) {
  return (
    <div className={`star-rating ${readOnly ? 'readonly' : ''}`} aria-label={`Rating ${value} of ${max}`}>
      {Array.from({ length: max }, (_, i) => {
        const starValue = i + 1;
        const filled = starValue <= Number(value || 0);
        return (
          <button
            key={starValue}
            type="button"
            className={`star ${filled ? 'filled' : ''}`}
            onClick={() => {
              if (!readOnly && onChange) onChange(starValue);
            }}
            disabled={readOnly}
            aria-label={`${starValue} star${starValue > 1 ? 's' : ''}`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
