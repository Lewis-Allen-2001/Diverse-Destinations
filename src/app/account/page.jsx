import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { SiteError } from "@/lib/errors";
import { getFavourites } from "@/lib/favourites";
import { addPhotos, getOwnPhotos } from "@/lib/photos";
import { getOwnProfile } from "@/lib/profiles";
import { addStars, getOwnReviews } from "@/lib/reviews";
import DeleteAccountButton from "../components/deleteAccountButton";
import OwnPhotos from "../components/ownPhotos";
import PlaceCard from "../components/placeCard";
import ProfileForm from "../components/profileForm";
import ReviewList from "../components/reviewList";
import SignInDetailsButton from "../components/signInDetailsButton";

export const metadata = { title: "My account" };

async function loadAccount() {
  const { getToken } = await auth();
  try {
    const [profile, favourites, reviews, photos] = await Promise.all([
      getOwnProfile(getToken),
      getFavourites(getToken).then(addPhotos).then(addStars),
      getOwnReviews(getToken),
      getOwnPhotos(getToken),
    ]);
    return { profile, favourites, reviews, photos };
  } catch (error) {
    if (error instanceof SiteError) return { error: error.message };
    throw error;
  }
}

function Section({ title, children }) {
  return (
    <section className="bg-white text-gray-900 p-6 rounded-lg shadow-lg">
      <h2 className="mb-4 text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function FindPlaces() {
  return (
    <Link
      href="/locations"
      className="text-blue-700 font-semibold underline focus:outline-hidden focus:ring-2 focus:ring-blue-600"
    >
      Find a place
    </Link>
  );
}

// src/proxy.ts makes sure people are signed in.
export default async function Account() {
  const { profile, favourites, reviews, photos, error } = await loadAccount();

  return (
    <main className="bg-gradient-to-r from-purple-700 via-pink-700 to-red-700 min-h-screen py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-center text-4xl font-bold text-white">My account</h1>

        {error ? (
          <p role="alert" className="bg-white p-6 rounded-lg shadow-lg font-semibold text-red-800">{error}</p>
        ) : (
          <>
            <Section title="Profile">
              <ProfileForm profile={profile} />
            </Section>

            <Section title="My favourites">
              {favourites.length > 0 ? (
                <ul className="grid gap-4">
                  {favourites.map((place) => (
                    <PlaceCard key={place.id} place={place} heading="h3" />
                  ))}
                </ul>
              ) : (
                <p>You haven&apos;t saved any places yet. <FindPlaces /> and choose &quot;Save to favourites&quot;.</p>
              )}
            </Section>

            <Section title="My reviews">
              {reviews.length > 0 ? (
                <ReviewList reviews={reviews} canEdit />
              ) : (
                <p>You haven&apos;t written any reviews yet. <FindPlaces /> you&apos;ve been to and tell people about it.</p>
              )}
            </Section>

            {photos.length > 0 && (
              <Section title="My photos">
                <OwnPhotos photos={photos} />
              </Section>
            )}
          </>
        )}

        <Section title="Email, password and security">
          <SignInDetailsButton />
        </Section>

        <Section title="Delete my account">
          <p className="mb-4">
            This deletes your account, profile, reviews, photos and favourites for good. It can&apos;t be undone.
          </p>
          <DeleteAccountButton />
        </Section>
      </div>
    </main>
  );
}
