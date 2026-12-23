import { addFavourite, removeFavourite } from "@/lib/favourites";
import { getPlaceDetails, readPlaceId } from "@/lib/geoapify";
import { checkRateLimit } from "@/lib/rateLimit";
import { asSignedIn } from "@/lib/signedIn";

export function PUT(request) {
  return asSignedIn(request, async (getToken, body) => {
    const placeId = readPlaceId(body);
    const limited = checkRateLimit(request);
    if (limited) return limited;

    await addFavourite(getToken, await getPlaceDetails(placeId));
  });
}

export function DELETE(request) {
  return asSignedIn(request, (getToken, body) => removeFavourite(getToken, readPlaceId(body)));
}
