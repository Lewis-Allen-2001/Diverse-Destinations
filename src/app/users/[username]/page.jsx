import { notFound } from "next/navigation";
import { SiteError } from "@/lib/errors";
import { getPublicProfile } from "@/lib/profiles";
import { getUserReviews } from "@/lib/reviews";
import Avatar from "../../components/avatar";
import ReviewList from "../../components/reviewList";

// Asks search engines to leave profiles out of their results.
export async function generateMetadata({ params }) {
  const { username } = await params;
  return { title: `${username}'s reviews | Diverse Destinations`, robots: { index: false } };
}

async function loadProfile(username) {
  try {
    const profile = await getPublicProfile(username);
    return { profile, reviews: profile ? await getUserReviews(profile.username) : [] };
  } catch (error) {
    if (error instanceof SiteError) return { error: error.message };
    throw error;
  }
}

// /users/<username>. Only people who made their profile public have a page.
export default async function PublicProfile({ params }) {
  const { username } = await params;
  const { profile, reviews, error } = await loadProfile(username);
  if (!profile && !error) notFound();

  return (
    <main className="bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 min-h-screen py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white text-gray-900 p-6 rounded-lg shadow-lg">
        {error ? (
          <p role="alert" className="font-semibold text-red-800">{error}</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-4">
              <Avatar username={profile.username} url={profile.avatar_url} size={80} />
              <h1 className="min-w-0 break-words text-4xl font-bold">{profile.username}</h1>
            </div>
            <h2 className="mt-6 mb-4 text-2xl font-bold">Places they&apos;ve reviewed</h2>
            {reviews.length > 0 ? <ReviewList reviews={reviews} /> : <p>No reviews yet.</p>}
          </>
        )}
      </div>
    </main>
  );
}
