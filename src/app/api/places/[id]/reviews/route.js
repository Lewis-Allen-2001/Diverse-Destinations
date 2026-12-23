import { errorResponse } from "@/lib/errors";
import { isPlaceId } from "@/lib/geoapify";
import { getPlaceReviews } from "@/lib/reviews";

// GET /api/places/<Geoapify place_id>/reviews (open to everyone)
export async function GET(_request, { params }) {
  const { id } = await params;
  if (!isPlaceId(id)) {
    return Response.json({ error: "Invalid place." }, { status: 400 });
  }

  try {
    return Response.json({ reviews: await getPlaceReviews(id) });
  } catch (error) {
    return errorResponse(error);
  }
}
