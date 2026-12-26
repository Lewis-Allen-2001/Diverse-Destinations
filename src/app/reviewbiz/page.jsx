import { auth } from "@clerk/nextjs/server";
import { SiteError } from "@/lib/errors";
import { getPlaceDetails, isPlaceId } from "@/lib/geoapify";
import { addPhotos } from "@/lib/photos";
import { getOwnProfile } from "@/lib/profiles";
import { getOwnReview } from "@/lib/reviews";
import AddPhotoButton from "../components/addPhotoButton";
import PlacePhoto from "../components/placePhoto";
import ReviewForm from "../components/reviewForm";

export const metadata = { title: "Leave a review" };

async function loadPlace(placeId) {
  const { getToken } = await auth();
  try {
    const [[place], review, profile] = await Promise.all([
      getPlaceDetails(placeId).then((details) => addPhotos([details])),
      getOwnReview(getToken, placeId),
      getOwnProfile(getToken),
    ]);
    return { place, review, username: profile?.isPublic && !profile.hidden ? profile.username : null };
  } catch (error) {
    if (error instanceof SiteError) return { error: error.message };
    throw error;
  }
}

// /reviewbiz?place=<Geoapify place_id>. src/proxy.ts makes sure people are signed in.
export default async function LeaveAReview({ searchParams }) {
  const { place: placeId } = await searchParams;
  const { place, review, username, error } = isPlaceId(placeId) ? await loadPlace(placeId) : {};

  return (
    <main className="bg-gradient-to-r from-purple-700 via-pink-700 to-red-700 min-h-screen py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center text-white mb-6">
          <h1 className="text-4xl font-bold mb-4">Leave A Review</h1>
          <p className="text-lg">Share how accessible a place was, to help other people plan their visit.</p>
        </div>
        <div className="bg-white text-gray-900 p-6 rounded-lg shadow-lg text-left">
          {place && (
            <>
              <div className="mb-6 flex flex-col gap-4 sm:flex-row">
                <PlacePhoto photo={place.photo} kind={place.kind} />
                <div className="min-w-0">
                  <h2 className="break-words text-2xl font-bold">{place.name}</h2>
                  <p className="mb-2">{place.address}</p>
                  {!place.photo && <AddPhotoButton place={{ id: placeId, name: place.name }} />}
                </div>
              </div>
              <ReviewForm placeId={placeId} review={review} username={username} />
            </>
          )}
          {error && <p role="alert" className="font-semibold text-red-800">{error}</p>}
          {!place && !error && <p>Find the place you visited first, then choose &quot;Leave a review&quot; next to it.</p>}
          <a href="/locations" className="mt-6 inline-block text-blue-700 font-semibold underline focus:outline-hidden focus:ring-2 focus:ring-blue-600">Find a place</a>
        </div>
      </div>
    </main>
  );
}
