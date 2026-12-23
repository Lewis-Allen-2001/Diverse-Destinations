"use client";

import { useState } from "react";
import PlaceReviews from "./placeReviews";
import StarRating from "./starRating";

const WHEELCHAIR = {
  yes: { label: "Wheelchair accessible", style: "bg-green-100 text-green-900" },
  limited: { label: "Partial wheelchair access", style: "bg-yellow-100 text-yellow-900" },
  unknown: { label: "Wheelchair access not confirmed", style: "bg-gray-200 text-gray-900" },
};

export default function PlaceCard({ place }) {
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const [details, setDetails] = useState(null);
  const [error, setError] = useState(null);

  const wheelchair = WHEELCHAIR[place.wheelchair] ?? WHEELCHAIR.unknown;
  const panelId = `details-${place.id}`;

  async function toggle() {
    if (open) {
      setOpen(false);
      return;
    }
    setOpen(true);
    setOpened(true);
    if (details) return;

    setError(null);
    try {
      const response = await fetch(`/api/places/${place.id}`);
      const data = await response.json().catch(() => null);
      if (!response.ok || !data) throw new Error(data?.error);
      setDetails(data);
    } catch (err) {
      setError(err.message || "We couldn't load the details. Please try again.");
    }
  }

  return (
    <li className="border border-gray-300 rounded-lg p-4">
      <h2 className="text-xl font-bold">{place.name}</h2>
      <p>{place.address}</p>
      {place.stars !== undefined && <PlaceStars stars={place.stars} />}
      <p className={`mt-2 inline-block rounded px-2 py-1 text-sm font-semibold ${wheelchair.style}`}>
        {wheelchair.label}
      </p>

      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
          className="text-blue-700 font-semibold underline focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          {open ? "Hide" : "Show"} access details and reviews<span className="sr-only"> for {place.name}</span>
        </button>
        <a
          href={`/reviewbiz?place=${place.id}`}
          className="text-blue-700 font-semibold underline focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          Leave a review<span className="sr-only"> of {place.name}</span>
        </a>
        <a
          href={`https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lon}#map=18/${place.lat}/${place.lon}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-700 font-semibold underline focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          View map<span className="sr-only"> of {place.name} (opens in a new tab)</span>
        </a>
      </div>

      <div id={panelId} hidden={!open} aria-live="polite" className="mt-3">
        {error && <p className="text-red-800">{error}</p>}
        {!details && !error && <p>Loading…</p>}
        {details && <Details details={details} />}
        <h3 className="mt-4 mb-1 text-lg font-bold">Reviews</h3>
        {opened && <PlaceReviews placeId={place.id} />}
      </div>
    </li>
  );
}

function PlaceStars({ stars }) {
  if (!stars) return <p className="mt-2">No star ratings yet</p>;

  const ratings = [
    ...(stars.overall ? [{ label: "Overall rating", value: stars.overall }] : []),
    { label: "Physical access", value: stars.physical },
    { label: "Sensory comfort", value: stars.sensory },
  ];
  return (
    <>
      <dl className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-[max-content_1fr]">
        {ratings.map(({ label, value }) => (
          <div key={label} className="contents">
            <dt className="font-semibold">{label}</dt>
            <dd>{value ? <StarRating value={value} /> : "Not rated yet"}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-gray-700">
        From {stars.total} {stars.total === 1 ? "review" : "reviews"}
      </p>
    </>
  );
}

function Details({ details }) {
  const rows = [...details.access];
  if (details.openingHours) rows.push({ label: "Opening hours", value: details.openingHours });
  if (details.phone) rows.push({ label: "Phone", value: details.phone });

  return (
    <>
      {details.access.length === 0 && <p>No access details have been recorded for this place yet.</p>}
      {rows.length > 0 && (
        <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-[max-content_1fr]">
          {rows.map(({ label, value }) => (
            <div key={label} className="contents">
              <dt className="font-semibold">{label}</dt>
              <dd className="break-words">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {details.website && (
        <p className="mt-2">
          <a href={details.website} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">
            Visit website<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      )}
    </>
  );
}
