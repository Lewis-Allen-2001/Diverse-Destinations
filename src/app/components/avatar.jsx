"use client";

import Image from "next/image";
import { useState } from "react";

// Clerk stores the pictures and sends back whatever size is asked for.
function clerkLoader({ src, width }) {
  return `${src}?width=${width}&height=${width}&fit=crop`;
}

// A person's picture, or the first letter of their username if they don't have
// one. Screen readers skip it, so always show the username next to it.
export default function Avatar({ username, url, size = 40 }) {
  const [brokenUrl, setBrokenUrl] = useState(null);

  if (url && url !== brokenUrl) {
    return (
      <Image
        src={url}
        loader={clerkLoader}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
        onError={() => setBrokenUrl(url)}
        className="shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size / 2 }}
      className="flex shrink-0 items-center justify-center rounded-full bg-purple-800 font-bold text-white"
    >
      {username.charAt(0).toUpperCase() || "?"}
    </span>
  );
}
