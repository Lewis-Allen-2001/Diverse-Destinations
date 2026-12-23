import { currentUser } from "@clerk/nextjs/server";
import { parseProfile, saveProfile } from "@/lib/profiles";
import { asSignedIn } from "@/lib/signedIn";

// Only real pictures are copied. Clerk's stand-in for people without one shows
// the initials of their real name.
async function currentPicture() {
  const user = await currentUser();
  return user?.hasImage && user.imageUrl.startsWith("https://img.clerk.com/") ? user.imageUrl : null;
}

// Saves the signed-in person's username and whether their profile is public,
// along with the address of their current picture.
export function PUT(request) {
  return asSignedIn(request, async (getToken, body) => {
    const profile = parseProfile(body);
    await saveProfile(getToken, { ...profile, avatarUrl: await currentPicture() });
  });
}
