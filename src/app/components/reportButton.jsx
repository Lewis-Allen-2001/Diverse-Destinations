"use client";

import { useEffect, useId, useRef, useState } from "react";
import { callApi } from "@/lib/callApi";
import { MAX_REPORT_LENGTH, REPORT_REASONS } from "@/lib/reportReasons";
import { useAction } from "@/lib/useAction";

// about finishes the button's name for screen readers, such as "by sam".
export default function ReportButton({ reviewId, about }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);

  return (
    <>
      {!sent && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-sm text-gray-700 underline focus:outline-hidden focus:ring-2 focus:ring-blue-600"
        >
          Report<span className="sr-only"> the review {about}</span>
        </button>
      )}
      <p role="status" className="text-sm font-semibold">
        {sent && "Thank you. We'll take a look at this review."}
      </p>
      {open && <ReportDialog reviewId={reviewId} onClose={() => setOpen(false)} onSent={() => setSent(true)} />}
    </>
  );
}

function ReportDialog({ reviewId, onClose, onSent }) {
  const dialog = useRef(null);
  const id = useId();
  const { busy, error, run } = useAction();

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => {
      await callApi(`/api/reviews/${reviewId}/report`, { method: "POST", body });
      onSent();
      dialog.current.close();
    });
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby={`${id}-title`}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg bg-white p-6 text-gray-900 shadow-lg backdrop:bg-black/60"
    >
      <form onSubmit={handleSubmit} className="grid gap-4">
        <h2 id={`${id}-title`} className="text-2xl font-bold">Report this review</h2>
        <p>We don&apos;t record who sent a report, and the person who wrote the review won&apos;t be told.</p>
        <fieldset>
          <legend className="mb-2 font-semibold">What&apos;s wrong with it?</legend>
          <div className="grid gap-2">
            {Object.entries(REPORT_REASONS).map(([value, label]) => (
              <label key={value} className="flex items-center gap-2">
                <input type="radio" name="reason" value={value} required className="h-5 w-5 shrink-0" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor={`${id}-details`} className="mb-1 block font-semibold">
            Anything else we should know? (optional)
          </label>
          <textarea
            id={`${id}-details`}
            name="details"
            rows={3}
            maxLength={MAX_REPORT_LENGTH}
            className="w-full rounded-lg border border-gray-500 px-3 py-2 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <p role="alert" className="font-semibold text-red-800">{error}</p>
        <div className="flex flex-wrap gap-4">
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800 disabled:bg-gray-600 focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            Send report
          </button>
          <button
            type="button"
            onClick={() => dialog.current.close()}
            className="rounded-lg border border-blue-700 px-4 py-2 font-semibold text-blue-700 hover:bg-blue-50 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
          >
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  );
}
