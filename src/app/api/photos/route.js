import { SiteError } from "@/lib/errors";
import { getPlaceDetails, readPlaceId } from "@/lib/geoapify";
import { isPhotoId } from "@/lib/photoRules";
import { parsePhoto, removePhotos, savePhoto } from "@/lib/photos";
import { checkRateLimit } from "@/lib/rateLimit";
import { asSignedIn } from "@/lib/signedIn";

// Sends in a photo of a place, as a form with placeId, description and photo.
export function POST(request) {
  return asSignedIn(request, async (getToken, body) => {
    if (!(body instanceof FormData)) throw new SiteError("Please choose a photo.", 400);
    const placeId = readPlaceId({ placeId: body.get("placeId") });
    const photo = await parsePhoto(body);
    const limited = checkRateLimit(request, "photo");
    if (limited) return limited;

    await savePhoto(getToken, await getPlaceDetails(placeId), photo);
  });
}

export function DELETE(request) {
  return asSignedIn(request, async (getToken, body) => {
    if (!isPhotoId(body?.photoId)) throw new SiteError("Invalid photo.", 400);
    await removePhotos(getToken, [body.photoId]);
  });
}
