// Server-side only: only import this from API routes.
import { clerkClient } from "@clerk/nextjs/server";
import { SiteError } from "./errors";
import { getOwnPhotos, removePhotos } from "./photos";
import { check, supabase } from "./supabase";

// Every table with rows that belong to a person, so add any new ones here.
// Photos are separate because they have files too.
// Profiles go first: if something fails part way through, the person's name is
// already off the site.
const TABLES = ["profiles", "reviews", "favourites"];

// Deletes everything the signed-in person has saved, and then their Clerk
// account. The account goes last, so if anything fails they can still sign in
// and try again.
export async function deleteAccount(getToken, userId) {
  for (const table of TABLES) {
    check(await supabase(getToken).from(table).delete().eq("user_id", userId));
  }
  const photos = await getOwnPhotos(getToken);
  await removePhotos(getToken, photos.map((photo) => photo.id));

  const clerk = await clerkClient();
  try {
    await clerk.users.deleteUser(userId);
  } catch (error) {
    if (error.status === 404) return; // Already deleted.
    console.error(`Clerk error ${error.status}: ${error.errors?.[0]?.message ?? error.message}`);
    throw new SiteError(
      "We deleted your profile, reviews, photos and favourites, but couldn't remove your sign-in details. Please try again.",
      502
    );
  }
}
