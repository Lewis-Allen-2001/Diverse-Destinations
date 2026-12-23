"use client";

import { useAuth, useClerk } from "@clerk/nextjs";
import { useState } from "react";
import { callApi } from "@/lib/callApi";
import { useAction } from "@/lib/useAction";

const HEART_PATH =
  "M12 21C5.5 16.2 2.5 12.6 2.5 8.7 2.5 5.9 4.7 3.8 7.4 3.8c1.8 0 3.5.9 4.6 2.5 1.1-1.6 2.8-2.5 4.6-2.5 2.7 0 4.9 2.1 4.9 4.9 0 3.9-3 7.5-9.5 12.3Z";

export default function FavouriteButton({ place }) {
  const { isSignedIn } = useAuth();
  const { openSignIn } = useClerk();
  const [favourite, setFavourite] = useState(place.favourite);
  const { busy, message, error, run } = useAction();

  function toggle() {
    if (busy) return;
    if (isSignedIn === false) {
      const thisPage = window.location.href;
      openSignIn({ fallbackRedirectUrl: thisPage, signUpFallbackRedirectUrl: thisPage });
      return;
    }

    run(async () => {
      await callApi("/api/favourites", { method: favourite ? "DELETE" : "PUT", body: { placeId: place.id } });
      setFavourite(!favourite);
      return favourite ? "Removed from your favourites." : "Saved to your favourites.";
    });
  }

  return (
    <div className="mt-3">
      {/* Not disabled while busy, because that would lose the keyboard focus. */}
      <button
        type="button"
        aria-disabled={busy}
        onClick={toggle}
        className="flex items-center gap-2 text-left text-blue-700 font-semibold underline aria-disabled:text-gray-600 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          className={`h-5 w-5 shrink-0 text-red-700 ${favourite ? "fill-current" : "fill-none"}`}
        >
          <path d={HEART_PATH} />
        </svg>
        <span>
          {favourite ? "Remove from favourites" : "Save to favourites"}
          <span className="sr-only"> ({place.name})</span>
        </span>
      </button>
      <p role="status" className="text-sm text-gray-700">{message}</p>
      <p role="alert" className="text-red-800">{error}</p>
    </div>
  );
}
