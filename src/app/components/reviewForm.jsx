"use client";

import { useState } from "react";
import { MAX_COMMENT_LENGTH, RATING_BASIS, REVIEW_QUESTIONS } from "@/lib/reviewQuestions";

const EMPTY = Object.fromEntries([...Object.keys(REVIEW_QUESTIONS), "comment"].map((key) => [key, ""]));

function toFormValues(review) {
  if (!review) return EMPTY;
  return Object.fromEntries(Object.keys(EMPTY).map((key) => [key, review[key] ?? ""]));
}

export default function ReviewForm({ placeId, review }) {
  const [values, setValues] = useState(() => toFormValues(review));
  const [hasReview, setHasReview] = useState(Boolean(review));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  function setValue(key, value) {
    setValues((previous) => ({ ...previous, [key]: value }));
  }

  // Returns true if it worked. The answers stay in the form if it did not.
  async function send(method, body) {
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch("/api/reviews", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, placeId }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error);
      return true;
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (await send("PUT", values)) {
      setHasReview(true);
      setMessage("Thank you. Your review has been saved.");
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete your review of this place?")) return;
    if (await send("DELETE")) {
      setHasReview(false);
      setValues(EMPTY);
      setMessage("Your review has been deleted.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6">
      <p>
        Skip anything you&apos;re not sure about. Your answers about {RATING_BASIS} are turned into a star rating
        for this place.
      </p>
      <p>
        Reviews are public. We don&apos;t show your name, but please don&apos;t include medical details or anything
        else you want to keep private.
      </p>

      {Object.entries(REVIEW_QUESTIONS).map(([key, { question, answers }]) => (
        <fieldset key={key}>
          <legend className="font-semibold mb-2">{question}</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {Object.entries({ ...answers, "": "Not sure" }).map(([value, label]) => (
              <label key={value} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={key}
                  value={value}
                  checked={values[key] === value}
                  onChange={() => setValue(key, value)}
                  className="h-5 w-5"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <div>
        <label htmlFor="comment" className="block font-semibold mb-1">
          Anything else that would help someone planning a visit? (optional)
        </label>
        <textarea
          id="comment"
          rows={5}
          maxLength={MAX_COMMENT_LENGTH}
          value={values.comment}
          onChange={(event) => setValue("comment", event.target.value)}
          className="w-full border border-gray-500 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>

      <div className="flex flex-wrap gap-4">
        <button
          type="submit"
          disabled={busy}
          className="bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-800 disabled:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
        >
          {hasReview ? "Update review" : "Save review"}
        </button>
        {hasReview && (
          <button
            type="button"
            disabled={busy}
            onClick={handleDelete}
            className="border border-red-800 text-red-800 font-semibold py-2 px-4 rounded-lg hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-800"
          >
            Delete review
          </button>
        )}
      </div>

      <p role="status" className="font-semibold">{message}</p>
      <p role="alert" className="font-semibold text-red-800">{error}</p>
    </form>
  );
}
