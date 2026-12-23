import { errorResponse } from "@/lib/errors";
import { getPlaceDetails, isPlaceId } from "@/lib/geoapify";
import { checkRateLimit } from "@/lib/rateLimit";

// GET /api/places/<Geoapify place_id>
export async function GET(request, { params }) {
  const { id } = await params;
  if (!isPlaceId(id)) {
    return Response.json({ error: "Invalid place." }, { status: 400 });
  }

  const limited = checkRateLimit(request);
  if (limited) return limited;

  try {
    return Response.json(await getPlaceDetails(id));
  } catch (error) {
    return errorResponse(error);
  }
}
