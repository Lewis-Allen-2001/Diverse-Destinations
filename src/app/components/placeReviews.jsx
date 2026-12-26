"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { callApi } from "@/lib/callApi";
import { monthAndYear } from "@/lib/format";
import { REVIEW_QUESTIONS } from "@/lib/reviewQuestions";
import Avatar from "./avatar";
import ReportButton from "./reportButton";

// For example "Quiet (3), Loud (1)", or null if nobody answered.
function summarise(reviews, key, answers) {
  const parts = Object.entries(answers)
    .map(([value, label]) => ({ label, count: reviews.filter((review) => review[key] === value).length }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count)
    .map(({ label, count }) => `${label} (${count})`);
  return parts.length ? parts.join(", ") : null;
}

// Reviews only have a username if the person made their profile public.
function Reviewer({ review }) {
  const date = monthAndYear(review.updated_at);
  if (!review.username) return <p className="text-sm text-gray-700">Anonymous, {date}</p>;

  return (
    <div className="flex items-center gap-2 text-sm text-gray-700">
      <Avatar username={review.username} url={review.avatar_url} size={32} />
      <p>
        <Link
          href={`/users/${review.username}`}
          className="text-blue-700 font-semibold underline focus:outline-hidden focus:ring-2 focus:ring-blue-600"
        >
          {review.username}
        </Link>
        , {date}
      </p>
    </div>
  );
}

export default function PlaceReviews({ placeId }) {
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await callApi(`/api/places/${placeId}/reviews`);
        if (!cancelled) setReviews(data.reviews);
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [placeId]);

  if (error) return <p className="text-red-800">{error}</p>;
  if (!reviews) return <p>Loading reviews…</p>;
  if (reviews.length === 0) return <p>No reviews yet. If you&apos;ve been here, yours would be the first.</p>;

  const summary = Object.entries(REVIEW_QUESTIONS)
    .map(([key, { label, answers }]) => ({ label, value: summarise(reviews, key, answers) }))
    .filter(({ value }) => value);
  const comments = reviews.filter((review) => review.comment);

  return (
    <>
      <p>{reviews.length === 1 ? "From 1 review" : `From the latest ${reviews.length} reviews`}</p>
      {summary.length > 0 && (
        <dl className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-[max-content_1fr]">
          {summary.map(({ label, value }) => (
            <div key={label} className="contents">
              <dt className="font-semibold">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {comments.length > 0 && (
        <ul className="mt-3 grid gap-3">
          {comments.map((review) => (
            <li key={review.id} className="border-l-4 border-gray-300 pl-3">
              <Reviewer review={review} />
              <p className="mt-1 whitespace-pre-line break-words">{review.comment}</p>
              <div className="text-sm"><ReportButton type="review" id={review.id} about={review.username ? `the review by ${review.username}` : `the review starting “${review.comment.slice(0, 40)}”`} /></div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
