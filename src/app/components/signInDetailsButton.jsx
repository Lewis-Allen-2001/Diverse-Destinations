"use client";

import { useClerk } from "@clerk/nextjs";

// Opens Clerk's own window. Its picture section is hidden because pictures are
// changed on our account page, which also updates the public profile.
export default function SignInDetailsButton() {
  const { openUserProfile } = useClerk();
  return (
    <button
      type="button"
      onClick={() => openUserProfile({ appearance: { elements: { profileSection__profile: { display: "none" } } } })}
      className="border border-blue-700 text-blue-700 font-semibold py-2 px-4 rounded-lg hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
    >
      Change sign-in details
    </button>
  );
}
