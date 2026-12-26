"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { callApi } from "@/lib/callApi";
import { CATEGORIES } from "@/lib/categories";
import PlaceCard from "./placeCard";

// Coming back to a search loads at most this many pages of results again.
const MAX_PAGES_RESTORED = 5;

function fetchPlaces(search, offset) {
  const params = new URLSearchParams({
    q: search.query,
    category: search.category,
    offset: String(offset),
  });
  if (search.accessibleOnly) params.set("accessible", "1");

  return callApi(`/api/places?${params}`);
}

// The search is kept in the page's address, so that it's still there after
// going to another page and pressing Back, and so that it can be shared:
// ?q=York&category=food&accessible=1&pages=2&place=<the one that's open>
function readAddress(params) {
  const category = params.get("category");
  return {
    search: {
      query: (params.get("q") ?? "").trim(),
      category: Object.hasOwn(CATEGORIES, category) ? category : Object.keys(CATEGORIES)[0],
      accessibleOnly: params.get("accessible") === "1",
    },
    pages: Math.min(Number(params.get("pages")) || 1, MAX_PAGES_RESTORED),
    place: params.get("place"),
  };
}

export default function PlaceSearch() {
  const params = useSearchParams();
  const form = useRef(null);
  // The last address this component wrote or read. Any other address means
  // the person has gone somewhere new, such as back to an earlier search.
  const address = useRef("");
  // The search that produced the results on screen. "Show more" repeats this
  // one, even if the form has been edited since.
  const [search, setSearch] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [placeToOpen, setPlaceToOpen] = useState(null);
  const latestRequest = useRef(0);

  // Returns the reply, or null if it failed or a newer search has replaced it.
  const run = useCallback(async (nextSearch, offset) => {
    const request = ++latestRequest.current;
    setLoading(true);
    setError(null);
    if (offset === 0) setResult(null);

    try {
      const data = await fetchPlaces(nextSearch, offset);
      if (request !== latestRequest.current) return null;
      setSearch(nextSearch);
      setResult((previous) => {
        if (offset === 0 || !previous) return data;
        const seen = new Set(previous.places.map((place) => place.id));
        const added = data.places.filter((place) => !seen.has(place.id));
        return { ...data, places: [...previous.places, ...added] };
      });
      return data;
    } catch (err) {
      if (request === latestRequest.current) setError(err.message);
      return null;
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, []);

  // Fills in the form and repeats the search from the address.
  const restore = useCallback(async ({ search: saved, pages, place }) => {
    const fields = form.current.elements;
    fields.query.value = saved.query;
    fields.category.value = saved.category;
    fields.accessibleOnly.checked = saved.accessibleOnly;

    if (!saved.query) {
      latestRequest.current += 1; // Ignore any search that's still running.
      setResult(null);
      setError(null);
      setLoading(false);
      return;
    }
    setPlaceToOpen(place);
    let data = await run(saved, 0);
    for (let page = 1; page < pages && data && data.nextOffset !== null; page++) {
      data = await run(saved, data.nextOffset);
    }
  }, [run]);

  useEffect(() => {
    const current = params.toString();
    if (current === address.current) return;
    address.current = current;
    restore(readAddress(params));
  }, [params, restore]);

  // Changes parts of the address without loading anything. null removes a part.
  function updateAddress(changes) {
    const next = new URLSearchParams(address.current);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    address.current = next.toString();
    window.history.replaceState(null, "", `?${next}`);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const nextSearch = {
      query: fields.get("query").trim(),
      category: fields.get("category"),
      accessibleOnly: fields.get("accessibleOnly") === "on",
    };
    updateAddress({
      q: nextSearch.query,
      category: nextSearch.category,
      accessible: nextSearch.accessibleOnly ? "1" : null,
      pages: null,
      place: null,
    });
    setPlaceToOpen(null);
    run(nextSearch, 0);
  }

  async function showMore() {
    if (await run(search, result.nextOffset)) {
      const pages = Number(new URLSearchParams(address.current).get("pages")) || 1;
      updateAddress({ pages: pages + 1 });
    }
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
      <form ref={form} onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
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
            className="w-full border border-gray-500 rounded-lg py-2 px-3 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <div>
          <label htmlFor="category" className="block font-semibold mb-1">Type of place</label>
          <select
            id="category"
            name="category"
            className="w-full border border-gray-500 rounded-lg py-2 px-3 bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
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
          className="bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-800 disabled:bg-gray-600 focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
        >
          Search
        </button>
      </form>

      <p role="status" className={status ? "mt-6 font-semibold" : ""}>{status}</p>
      <p role="alert" className={error ? "mt-6 font-semibold text-red-800" : ""}>{error}</p>

      {result?.places.length > 0 && (
        <ul className="mt-4 grid gap-4">
          {result.places.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              startOpen={place.id === placeToOpen}
              onToggle={(open) => updateAddress({ place: open ? place.id : null })}
            />
          ))}
        </ul>
      )}

      {result && result.nextOffset !== null && (
        <button
          type="button"
          disabled={loading}
          onClick={showMore}
          className="mt-4 border border-blue-700 text-blue-700 font-semibold py-2 px-4 rounded-lg hover:bg-blue-50 disabled:text-gray-600 disabled:border-gray-600 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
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
