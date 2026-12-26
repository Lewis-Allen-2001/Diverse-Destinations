"use client";

import Image from "next/image";
import { useState } from "react";
import ReportButton from "./reportButton";

// Shown for places without a photo: a cup, a bed, a tree and so on.
const DRAWINGS = {
  attractions: "M4 8h4l1.5-2.5h5L16 8h4v11H4zM12 16.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z",
  culture: "M3 9l9-5 9 5zM5 9v9M9.7 9v9M14.3 9v9M19 9v9M3 20h18",
  food: "M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3v3M12.5 3v3",
  stay: "M3 6v13M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-8v6M6.5 13a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z",
  nature: "M12 21v-6M12 3l5.5 7H15l4 5H5l4-5H6.5z",
  shops: "M5 8h14l1 12H4zM8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5",
  toilets: "M7 6.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM7 9v11M4.5 9h5v6h-5zM17 6.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 15v5M17 9l-3 6h6zM12 4v16",
  other: "M12 21c-4-4.5-6.5-7.800-6.5-11a6.5 6.5 0 0 1 13 0c0 3.200-2.5 6.5-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
};

// photo is { src, alt, credit: { text, url } }, or null. Photos from visitors
// also have an id, so that people can report them.
export default function PlacePhoto({ photo, kind }) {
  const [brokenSrc, setBrokenSrc] = useState(null);

  if (!photo || photo.src === brokenSrc) {
    return (
      <div
        aria-hidden="true"
        className="flex h-24 w-full shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-800 sm:h-36 sm:w-48"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-14 w-14">
          <path d={DRAWINGS[kind] ?? DRAWINGS.other} />
        </svg>
      </div>
    );
  }
  return (
    <figure className="w-full shrink-0 sm:w-48">
      <Image
        src={photo.src}
        alt={photo.alt}
        width={500}
        height={375}
        unoptimized
        onError={() => setBrokenSrc(photo.src)}
        className="h-48 w-full rounded-lg bg-gray-200 object-cover sm:h-36"
      />
      <figcaption className="mt-1 flex flex-wrap gap-x-3 text-xs text-gray-700">
        {photo.credit.url ? (
          <a
            href={photo.credit.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline focus:outline-hidden focus:ring-2 focus:ring-blue-600"
          >
            Photo: {photo.credit.text}<span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          <span>Photo: {photo.credit.text}</span>
        )}
        {photo.id && <ReportButton type="photo" id={photo.id} about={`the photo: ${photo.alt}`} />}
      </figcaption>
    </figure>
  );
}
