import { getPlaceDetails, PlacesError } from "@/lib/geoapify";

// GET /api/places/<Geoapify place_id>
export async function GET(_request, { params }) {
  const { id } = await params;
  if (!/^[0-9a-f]{10,600}$/i.test(id)) {
    return Response.json({ error: "Invalid place." }, { status: 400 });
  }

  try {
    return Response.json(await getPlaceDetails(id));
  } catch (error) {
    if (error instanceof PlacesError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }
}
