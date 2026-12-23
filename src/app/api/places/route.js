import { CATEGORIES } from "@/lib/categories";
import { MAX_OFFSET, PlacesError, searchPlaces } from "@/lib/geoapify";
import { checkRateLimit } from "@/lib/rateLimit";
import { getPlaceRatings, ReviewsError } from "@/lib/reviews";

// Adds each place's average star rating, or null if nobody has rated it yet.
// If ratings can't be loaded the places are returned without them, so that a
// problem with reviews never stops people searching.
async function addRatings(places) {
  try {
    const ratings = await getPlaceRatings(places.map((place) => place.id));
    return places.map((place) => ({ ...place, rating: ratings[place.id] ?? null }));
  } catch (error) {
    if (error instanceof ReviewsError) return places;
    throw error;
  }
}

// GET /api/places?q=York&category=food&accessible=1&offset=0
export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const query = (params.get("q") ?? "").trim();
  const category = params.get("category") ?? "attractions";
  const offset = Number(params.get("offset") ?? 0);

  if (query.length < 2 || query.length > 100) {
    return Response.json({ error: "Enter a town, city or postcode." }, { status: 400 });
  }
  if (!Object.hasOwn(CATEGORIES, category)) {
    return Response.json({ error: "Unknown category." }, { status: 400 });
  }
  if (!Number.isInteger(offset) || offset < 0 || offset > MAX_OFFSET) {
    return Response.json({ error: "Invalid offset." }, { status: 400 });
  }

  const limited = checkRateLimit(request);
  if (limited) return limited;

  try {
    const result = await searchPlaces({
      query,
      category,
      accessibleOnly: params.get("accessible") === "1",
      offset,
    });
    return Response.json({ ...result, places: await addRatings(result.places) });
  } catch (error) {
    if (error instanceof PlacesError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }
}
