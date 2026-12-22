import { auth } from "@clerk/nextjs/server";
import { getPlaceDetails, isPlaceId, PlacesError } from "@/lib/geoapify";
import { getOwnReview, ReviewsError } from "@/lib/reviews";
import ReviewForm from "../components/reviewForm";

async function loadPlace(placeId) {
  const { getToken } = await auth();
  try {
    const [place, review] = await Promise.all([getPlaceDetails(placeId), getOwnReview(getToken, placeId)]);
    return { place, review };
  } catch (error) {
    if (error instanceof PlacesError || error instanceof ReviewsError) return { error: error.message };
    throw error;
  }
}

// /reviewbiz?place=<Geoapify place_id>. The middleware makes sure people are signed in.
export default async function LeaveAReview({ searchParams }) {
  const { place: placeId } = await searchParams;
  const { place, review, error } = isPlaceId(placeId) ? await loadPlace(placeId) : {};

  return (
    <main className="bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 min-h-screen py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center text-white mb-6">
          <h1 className="text-4xl font-bold mb-4">Leave A Review</h1>
          <p className="text-lg">Share how accessible a place was, to help other people plan their visit.</p>
        </div>
        <div className="bg-white text-gray-900 p-6 rounded-lg shadow-lg text-left">
          {place && (
            <>
              <h2 className="text-2xl font-bold">{place.name}</h2>
              <p className="mb-6">{place.address}</p>
              <ReviewForm placeId={placeId} review={review} />
            </>
          )}
          {error && <p role="alert" className="font-semibold text-red-800">{error}</p>}
          {!place && !error && <p>Find the place you visited first, then choose &quot;Leave a review&quot; next to it.</p>}
          <a href="/locations" className="mt-6 inline-block text-blue-700 font-semibold underline focus:outline-none focus:ring-2 focus:ring-blue-600">Find a place</a>
        </div>
      </div>
    </main>
  );
}
