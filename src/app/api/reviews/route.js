import { auth } from "@clerk/nextjs/server";
import { getPlaceDetails, isPlaceId, PlacesError } from "@/lib/geoapify";
import { checkRateLimit } from "@/lib/rateLimit";
import { deleteReview, parseAnswers, ReviewsError, saveReview } from "@/lib/reviews";

// Checks the person is signed in and the place is valid, then runs the action.
async function handle(request, action) {
  const { userId, getToken } = await auth();
  if (!userId) {
    return Response.json({ error: "Please sign in to leave a review." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!isPlaceId(body?.placeId)) {
    return Response.json({ error: "Invalid place." }, { status: 400 });
  }

  try {
    return (await action(getToken, body)) ?? Response.json({ ok: true });
  } catch (error) {
    if (error instanceof ReviewsError || error instanceof PlacesError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }
}

// Adds or replaces the signed-in person's review of a place.
export function PUT(request) {
  return handle(request, async (getToken, body) => {
    const answers = parseAnswers(body);
    const limited = checkRateLimit(request);
    if (limited) return limited;

    // Look the place up rather than trusting a name sent by the browser.
    await saveReview(getToken, await getPlaceDetails(body.placeId), answers);
  });
}

export function DELETE(request) {
  return handle(request, (getToken, body) => deleteReview(getToken, body.placeId));
}
