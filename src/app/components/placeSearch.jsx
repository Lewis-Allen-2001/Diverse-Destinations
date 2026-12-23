"use client";

import { useRef, useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import PlaceCard from "./placeCard";

async function fetchPlaces(search, offset) {
  const params = new URLSearchParams({
    q: search.query,
    category: search.category,
    offset: String(offset),
  });
  if (search.accessibleOnly) params.set("accessible", "1");

  const response = await fetch(`/api/places?${params}`);
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error ?? "Something went wrong. Please try again.");
  }
  return data;
}

export default function PlaceSearch() {
  // The search that produced the results on screen. "Show more" repeats this
  // one, even if the form has been edited since.
  const [search, setSearch] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const latestRequest = useRef(0);

  async function run(nextSearch, offset) {
    const request = ++latestRequest.current;
    setLoading(true);
    setError(null);
    if (offset === 0) setResult(null);

    try {
      const data = await fetchPlaces(nextSearch, offset);
      if (request !== latestRequest.current) return;
      setSearch(nextSearch);
      setResult((previous) => {
        if (offset === 0 || !previous) return data;
        const seen = new Set(previous.places.map((place) => place.id));
        const added = data.places.filter((place) => !seen.has(place.id));
        return { ...data, places: [...previous.places, ...added] };
      });
    } catch (err) {
      if (request === latestRequest.current) setError(err.message);
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    run(
      {
        query: form.get("query").trim(),
        category: form.get("category"),
        accessibleOnly: form.get("accessibleOnly") === "on",
      },
      0
    );
  }

  let status = "";
  if (loading) status = "Searching…";
  else if (result && !error) {
    const count = result.places.length;
    status = count
      ? `Showing ${count} ${count === 1 ? "place" : "places"} in ${result.area}`
      : `No places found in ${result.area}. Try another type of place, or turn off the wheelchair filter.`;
  }

  return (
    <div className="bg-white text-gray-900 p-6 rounded-lg shadow-lg text-left">
      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="query" className="block font-semibold mb-1">Town, city or postcode</label>
          <input
            id="query"
            name="query"
            type="text"
            required
            minLength={2}
            maxLength={100}
            autoComplete="off"
            className="w-full border border-gray-500 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <div>
          <label htmlFor="category" className="block font-semibold mb-1">Type of place</label>
          <select
            id="category"
            name="category"
            className="w-full border border-gray-500 rounded-lg py-2 px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {Object.entries(CATEGORIES).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="accessibleOnly" className="h-5 w-5 shrink-0" />
          Only show places with full or partial wheelchair access
        </label>
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-800 disabled:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
        >
          Search
        </button>
      </form>

      <p role="status" className={status ? "mt-6 font-semibold" : ""}>{status}</p>
      <p role="alert" className={error ? "mt-6 font-semibold text-red-800" : ""}>{error}</p>

      {result?.places.length > 0 && (
        <ul className="mt-4 grid gap-4">
          {result.places.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </ul>
      )}

      {result && result.nextOffset !== null && (
        <button
          type="button"
          disabled={loading}
          onClick={() => run(search, result.nextOffset)}
          className="mt-4 border border-blue-700 text-blue-700 font-semibold py-2 px-4 rounded-lg hover:bg-blue-50 disabled:text-gray-600 disabled:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          Show more places
        </button>
      )}

      <p className="mt-6 text-sm text-gray-700">
        Star ratings come from visitors&apos; reviews. Physical access is about step-free access and accessible
        toilets. Sensory comfort is about quiet space, noise, lighting and crowds, which matter to many
        neurodivergent people. The overall rating is the average of the two.
      </p>
      <p className="mt-2 text-sm text-gray-700">
        Access information is added by volunteers and can be missing or out of date. Please check with the
        venue before you travel. Powered by{" "}
        <a className="underline" href="https://www.geoapify.com/">Geoapify</a>. Data ©{" "}
        <a className="underline" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.
      </p>
    </div>
  );
}
