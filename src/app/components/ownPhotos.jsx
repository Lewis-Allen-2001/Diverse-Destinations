"use client";

import Image from "next/image";
import { useState } from "react";
import { callApi } from "@/lib/callApi";
import { useAction } from "@/lib/useAction";

// The photos someone has sent in, for their account page.
export default function OwnPhotos({ photos }) {
  const [left, setLeft] = useState(photos);
  const { busy, message, error, run } = useAction();

  function remove(photo) {
    if (!window.confirm(`Remove your photo of ${photo.place_name}?`)) return;
    run(async () => {
      await callApi("/api/photos", { method: "DELETE", body: { photoId: photo.id } });
      setLeft((current) => current.filter(({ id }) => id !== photo.id));
      return "Your photo has been removed.";
    });
  }

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2">
        {left.map((photo) => (
          <li key={photo.id} className="min-w-0 break-words rounded-lg border border-gray-300 p-4">
            <Image
              src={`/api/photos/${photo.id}`}
              alt={photo.description}
              width={500}
              height={375}
              unoptimized
              className="h-48 w-full rounded-lg bg-gray-200 object-cover"
            />
            <h3 className="mt-2 text-lg font-bold">{photo.place_name}</h3>
            <p>{photo.approved ? "On the site" : "Waiting to be checked"}</p>
            <button
              type="button"
              disabled={busy}
              onClick={() => remove(photo)}
              className="mt-2 font-semibold text-red-800 underline disabled:text-gray-600 focus:outline-hidden focus:ring-2 focus:ring-red-800"
            >
              Remove photo<span className="sr-only"> of {photo.place_name}</span>
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className={message ? "mt-3 font-semibold" : ""}>{message}</p>
      <p role="alert" className={error ? "mt-3 font-semibold text-red-800" : ""}>{error}</p>
    </>
  );
}
