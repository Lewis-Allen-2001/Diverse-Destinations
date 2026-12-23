const STAR_PATH =
  "M12.0 2.6L14.6 9.0L21.5 9.5L16.2 14.0L17.9 20.7L12.0 17.0L6.1 20.7L7.8 14.0L2.5 9.5L9.4 9.0Z";

function Star({ filled }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      className={`h-5 w-5 shrink-0 ${filled ? "fill-current" : "fill-none"}`}
    >
      <path d={STAR_PATH} />
    </svg>
  );
}

function StarRow({ filled }) {
  return (
    <span className="flex w-max">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} filled={filled} />
      ))}
    </span>
  );
}

// Five stars filled up to the value, with part-filled stars for ratings such
// as 4.3. Screen readers skip the stars and read the number.
export default function StarRating({ value }) {
  return (
    <span className="flex items-center gap-x-2">
      <span aria-hidden="true" className="relative inline-block text-amber-700">
        <StarRow filled={false} />
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(value / 5) * 100}%` }}>
          <StarRow filled />
        </span>
      </span>
      {value} out of 5
    </span>
  );
}
