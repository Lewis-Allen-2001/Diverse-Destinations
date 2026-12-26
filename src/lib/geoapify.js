// Server-side only: this file reads the secret API key, so only import it from
// API routes, never from a "use client" component.
import { CATEGORIES, kindOfPlace } from "./categories";
import { SiteError } from "./errors";
import { readWikiLink } from "./wikimedia";

const BASE_URL = "https://api.geoapify.com";
const ONE_DAY = 60 * 60 * 24;

// 20 places cost 1 Geoapify credit, so this is the cheapest page size.
const PAGE_SIZE = 20;
export const MAX_OFFSET = 500;

// Places with a boundary we can search inside. Anything else (a street, a
// single building) is searched as a circle around the point instead.
const AREA_TYPES = ["country", "state", "county", "city", "postcode", "district", "suburb"];
const CIRCLE_METRES = 3000;

async function geoapify(path, params) {
  const apiKey = process.env.GEOAPIFY_API_KEY;
  if (!apiKey) {
    throw new SiteError(
      "Place search is not set up yet. Add GEOAPIFY_API_KEY to .env.local and restart the server.",
      503
    );
  }

  const url = `${BASE_URL}${path}?${new URLSearchParams({ ...params, apiKey })}`;

  let response;
  try {
    response = await fetch(url, {
      next: { revalidate: ONE_DAY },
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new SiteError("The places service did not respond. Please try again.", 502);
  }

  if (!response.ok) {
    // Never log the URL: it contains the API key.
    console.error(`Geoapify ${path} returned ${response.status}`);
    if (response.status === 401 || response.status === 403) {
      throw new SiteError("The places service rejected the API key. Check GEOAPIFY_API_KEY.", 502);
    }
    if (response.status === 429) {
      throw new SiteError("Too many searches right now. Please try again in a minute.", 429);
    }
    throw new SiteError("The places service had a problem. Please try again.", 502);
  }

  return response.json();
}

// "yes" | "limited" | "no" | "unknown"
function wheelchairFromCategories(categories) {
  if (categories.includes("wheelchair.yes")) return "yes";
  if (categories.includes("wheelchair.limited")) return "limited";
  return "unknown";
}

export async function searchPlaces({ query, category, accessibleOnly, offset }) {
  const geo = await geoapify("/v1/geocode/search", {
    text: query,
    format: "json",
    limit: "1",
    lang: "en",
  });
  const area = geo.results?.[0];
  if (!area) {
    throw new SiteError(`We couldn't find "${query}". Check the spelling, or add a country.`, 404);
  }

  const filter = AREA_TYPES.includes(area.result_type)
    ? `place:${area.place_id}`
    : `circle:${area.lon},${area.lat},${CIRCLE_METRES}`;

  const params = {
    categories: CATEGORIES[category].geoapify,
    filter,
    bias: `proximity:${area.lon},${area.lat}`,
    limit: String(PAGE_SIZE),
    offset: String(offset),
    lang: "en",
  };
  // One condition at a time: the docs don't say how several are combined.
  // Public toilets rarely have names, so they are not asked for one.
  if (accessibleOnly) params.conditions = "wheelchair";
  else if (category !== "toilets") params.conditions = "named";

  const data = await geoapify("/v2/places", params);
  const features = data.features ?? [];

  return {
    area: area.formatted,
    // Counted before unnamed places are dropped, so paging stays correct.
    nextOffset:
      features.length === PAGE_SIZE && offset + PAGE_SIZE <= MAX_OFFSET ? offset + PAGE_SIZE : null,
    places: features
      .map(({ properties: p }) => ({
        id: p.place_id,
        name: p.name || (category === "toilets" ? "Public toilet" : null),
        address: p.address_line2 || p.formatted || "",
        lat: p.lat,
        lon: p.lon,
        wheelchair: wheelchairFromCategories(p.categories ?? []),
        kind: category,
        wiki: readWikiLink(p.datasource?.raw ?? {}),
      }))
      .filter((place) => place.name),
  };
}

// OpenStreetMap tags worth showing, in display order.
const DETAIL_TAGS = [
  ["wheelchair", "Wheelchair access"],
  ["wheelchair:description", "Wheelchair notes"],
  ["toilets:wheelchair", "Accessible toilet"],
  ["changing_table", "Changing table"],
  ["automatic_door", "Automatic door"],
  ["elevator", "Lift"],
  ["hearing_loop", "Hearing loop"],
  ["tactile_paving", "Tactile paving"],
  ["tactile_writing:braille", "Braille"],
  ["sensory_friendly", "Sensory friendly"],
  ["sensory_friendly:accommodation", "Sensory accommodations"],
  ["sensory_friendly:conditional", "Sensory-friendly times"],
  ["quiet_hours", "Quiet hours"],
  ["outdoor_seating", "Outdoor seating"],
  ["air_conditioning", "Air conditioning"],
];

const VALUE_LABELS = {
  yes: "Yes",
  no: "No",
  true: "Yes",
  false: "No",
  limited: "Partial",
  designated: "Yes, purpose-built",
};

function toText(value) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value === "object") return null;
  const text = String(value);
  return VALUE_LABELS[text] ?? text.replaceAll("_", " ").replaceAll(";", ", ");
}

function safeWebsite(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function isPlaceId(value) {
  return typeof value === "string" && /^[0-9a-f]{10,600}$/i.test(value);
}

// Returns the placeId from a request's JSON, or throws if it isn't one.
export function readPlaceId(body) {
  if (!isPlaceId(body?.placeId)) throw new SiteError("Invalid place.", 400);
  return body.placeId;
}

export async function getPlaceDetails(id) {
  const data = await geoapify("/v2/place-details", { id, features: "details", lang: "en" });
  const p = data.features?.[0]?.properties;
  if (!p) throw new SiteError("We couldn't find details for that place.", 404);

  // The original OpenStreetMap tags hold more than Geoapify's own fields, but
  // are not guaranteed to be there, so fall back to those fields.
  const facilities = { ...p, ...p.facilities };
  const tags = {
    wheelchair: facilities.wheelchair_details?.condition ?? facilities.wheelchair,
    "wheelchair:description": facilities.wheelchair_details?.description,
    outdoor_seating: facilities.outdoor_seating,
    air_conditioning: facilities.air_conditioning,
    ...p.datasource?.raw,
  };

  const isToilet = p.categories?.some((category) => category.startsWith("amenity.toilet"));

  return {
    id,
    name: p.name || (isToilet ? "Public toilet" : p.address_line1 || "Unnamed place"),
    address: p.address_line2 || p.formatted || "",
    lat: p.lat,
    lon: p.lon,
    access: DETAIL_TAGS.map(([tag, label]) => ({ label, value: toText(tags[tag]) })).filter(
      (item) => item.value
    ),
    openingHours: typeof p.opening_hours === "string" ? p.opening_hours : null,
    phone: typeof p.contact?.phone === "string" ? p.contact.phone : null,
    website: safeWebsite(p.website),
    kind: kindOfPlace(p.categories),
    wiki: readWikiLink({ wikidata: p.wikidata, ...p.datasource?.raw }),
  };
}
