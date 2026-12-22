import { CATEGORIES } from "@/lib/categories";
import { MAX_OFFSET, PlacesError, searchPlaces } from "@/lib/geoapify";
import { checkRateLimit } from "@/lib/rateLimit";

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
    return Response.json(result);
  } catch (error) {
    if (error instanceof PlacesError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }
}
