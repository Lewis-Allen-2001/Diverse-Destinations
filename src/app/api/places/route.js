import { auth } from "@clerk/nextjs/server";
import { CATEGORIES } from "@/lib/categories";
import { errorResponse, SiteError } from "@/lib/errors";
import { getFavouriteIds } from "@/lib/favourites";
import { MAX_OFFSET, searchPlaces } from "@/lib/geoapify";
import { addPhotos } from "@/lib/photos";
import { checkRateLimit } from "@/lib/rateLimit";
import { addStars } from "@/lib/reviews";

// The IDs of the signed-in person's favourites. It's empty if they can't be
// loaded, so that a problem with favourites never stops people searching.
async function loadFavouriteIds() {
  const { userId, getToken } = await auth();
  if (!userId) return new Set();
  try {
    return await getFavouriteIds(getToken);
  } catch (error) {
    if (error instanceof SiteError) return new Set();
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
    const [places, favourites] = await Promise.all([addPhotos(result.places).then(addStars), loadFavouriteIds()]);
    return Response.json({
      ...result,
      places: places.map((place) => ({ ...place, favourite: favourites.has(place.id) })),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
