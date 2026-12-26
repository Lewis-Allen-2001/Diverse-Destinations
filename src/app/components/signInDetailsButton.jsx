"use client";

import { useClerk } from "@clerk/nextjs";

const HIDDEN = { display: "none" };

// Opens Clerk's own window. Changing pictures and deleting the account are
// hidden there, because our account page also updates what's in Supabase.
export default function SignInDetailsButton() {
  const { openUserProfile } = useClerk();
  return (
    <button
      type="button"
      onClick={() =>
        openUserProfile({
          appearance: { elements: { profileSection__profile: HIDDEN, profileSection__danger: HIDDEN } },
        })
      }
      className="border border-blue-700 text-blue-700 font-semibold py-2 px-4 rounded-lg hover:bg-blue-50 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
    >
      Change sign-in details
    </button>
  );
}
