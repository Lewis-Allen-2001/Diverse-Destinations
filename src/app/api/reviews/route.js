import { getPlaceDetails, readPlaceId } from "@/lib/geoapify";
import { checkRateLimit } from "@/lib/rateLimit";
import { deleteReview, parseAnswers, saveReview } from "@/lib/reviews";
import { asSignedIn } from "@/lib/signedIn";

// Adds or replaces the signed-in person's review of a place.
export function PUT(request) {
  return asSignedIn(request, async (getToken, body) => {
    const placeId = readPlaceId(body);
    const answers = parseAnswers(body);
    const limited = checkRateLimit(request);
    if (limited) return limited;

    // Look the place up rather than trusting a name sent by the browser.
    await saveReview(getToken, await getPlaceDetails(placeId), answers);
  });
}

export function DELETE(request) {
  return asSignedIn(request, (getToken, body) => deleteReview(getToken, readPlaceId(body)));
}
