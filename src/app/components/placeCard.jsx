"use client";

import { useEffect, useRef, useState } from "react";
import { callApi } from "@/lib/callApi";
import { mapUrl } from "@/lib/format";
import AddPhotoButton from "./addPhotoButton";
import FavouriteButton from "./favouriteButton";
import PlacePhoto from "./placePhoto";
import PlaceReviews from "./placeReviews";
import StarRating from "./starRating";

const WHEELCHAIR = {
  yes: { label: "Wheelchair accessible", style: "bg-green-100 text-green-900" },
  limited: { label: "Partial wheelchair access", style: "bg-yellow-100 text-yellow-900" },
  unknown: { label: "Wheelchair access not confirmed", style: "bg-gray-200 text-gray-900" },
};

// heading is the level that fits the page the card is on. startOpen shows the
// details straight away and scrolls to the card. onToggle is told when the
// details are opened or closed.
export default function PlaceCard({ place, heading: Heading = "h2", startOpen = false, onToggle }) {
  const card = useRef(null);
  const [startedOpen] = useState(startOpen);
  const [open, setOpen] = useState(startOpen);
  // How many times the details have been asked for. Opening the card again
  // only asks again if there was an error.
  const [attempts, setAttempts] = useState(startOpen ? 1 : 0);
  const [details, setDetails] = useState(null);
  const [error, setError] = useState(null);

  // Favourites are saved without this. It's in their access details instead.
  const wheelchair = WHEELCHAIR[place.wheelchair];
  const panelId = `details-${place.id}`;

  useEffect(() => {
    if (startedOpen) card.current.scrollIntoView();
  }, [startedOpen]);

  useEffect(() => {
    if (attempts === 0) return;
    let cancelled = false;
    async function load() {
      try {
        const data = await callApi(`/api/places/${place.id}`);
        if (!cancelled) setDetails(data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [attempts, place.id]);

  function toggle() {
    onToggle?.(!open);
    setOpen(!open);
    if (!open && (attempts === 0 || error)) {
      setError(null);
      setAttempts(attempts + 1);
    }
  }

  return (
    <li ref={card} className="min-w-0 break-words border border-gray-300 rounded-lg p-4">
      <div className="flex flex-col gap-4 sm:flex-row">
        <PlacePhoto photo={place.photo} kind={place.kind} />
        <div className="min-w-0">
          <Heading className="text-xl font-bold">{place.name}</Heading>
          <p>{place.address}</p>
          {place.stars !== undefined && <PlaceStars stars={place.stars} />}
          {wheelchair && (
            <p className={`mt-2 inline-block rounded px-2 py-1 text-sm font-semibold ${wheelchair.style}`}>
              {wheelchair.label}
            </p>
          )}

          <FavouriteButton place={place} />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
          className="text-left text-blue-700 font-semibold underline focus:outline-hidden focus:ring-2 focus:ring-blue-600"
        >
          {open ? "Hide" : "Show"} access details and reviews<span className="sr-only"> for {place.name}</span>
        </button>
        <a
          href={`/reviewbiz?place=${place.id}`}
          className="text-blue-700 font-semibold underline focus:outline-hidden focus:ring-2 focus:ring-blue-600"
        >
          Leave a review<span className="sr-only"> of {place.name}</span>
        </a>
        <a
          href={mapUrl(place)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-700 font-semibold underline focus:outline-hidden focus:ring-2 focus:ring-blue-600"
        >
          View map<span className="sr-only"> of {place.name} (opens in a new tab)</span>
        </a>
        {!place.photo && <AddPhotoButton place={place} />}
      </div>

      <div id={panelId} hidden={!open} aria-live="polite" className="mt-3">
        {error && <p className="text-red-800">{error}</p>}
        {!details && !error && <p>Loading…</p>}
        {details && <Details details={details} />}
        <h3 className="mt-4 mb-1 text-lg font-bold">Reviews</h3>
        {attempts > 0 && <PlaceReviews placeId={place.id} />}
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
