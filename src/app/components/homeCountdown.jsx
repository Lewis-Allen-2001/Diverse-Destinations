"use client";

import { useEffect, useState } from "react";

// Goes to the home page after a countdown, unless the person stops it.
export default function HomeCountdown({ seconds }) {
  const [left, setLeft] = useState(seconds);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    if (stopped) return;
    if (left === 0) {
      // A full page load, so that the whole site starts afresh signed out.
      window.location.replace("/");
      return;
    }
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left, stopped]);

  if (stopped) return <p role="status" className="mt-4">You&apos;ll stay on this page.</p>;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-4">
      <p>Taking you to the home page in {left} {left === 1 ? "second" : "seconds"}.</p>
      <button
        type="button"
        onClick={() => setStopped(true)}
        className="border border-blue-700 text-blue-700 font-semibold py-2 px-4 rounded-lg hover:bg-blue-50 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
      >
        Stay on this page
      </button>
    </div>
  );
}
