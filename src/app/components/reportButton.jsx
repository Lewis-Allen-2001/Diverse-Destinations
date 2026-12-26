"use client";

import { useId, useState } from "react";
import { callApi } from "@/lib/callApi";
import { MAX_REPORT_LENGTH, REPORT_REASONS } from "@/lib/reportReasons";
import { useAction } from "@/lib/useAction";
import Modal from "./modal";

// type is "review" or "photo". about finishes the button's name for screen
// readers, such as "the review by sam".
export default function ReportButton({ type, id, about }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);

  return (
    <>
      {!sent && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-gray-700 underline focus:outline-hidden focus:ring-2 focus:ring-blue-600"
        >
          Report<span className="sr-only"> {about}</span>
        </button>
      )}
      <p role="status" className="font-semibold">
        {sent && `Thank you. We'll take a look at this ${type}.`}
      </p>
      {open && (
        <Modal title={`Report this ${type}`} onClose={() => setOpen(false)}>
          <ReportForm
            type={type}
            reportedId={id}
            onCancel={() => setOpen(false)}
            onSent={() => {
              setSent(true);
              setOpen(false);
            }}
          />
        </Modal>
      )}
    </>
  );
}

function ReportForm({ type, reportedId, onCancel, onSent }) {
  const id = useId();
  const { busy, error, run } = useAction();

  function handleSubmit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => {
      await callApi(`/api/${type}s/${reportedId}/report`, { method: "POST", body });
      onSent();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <p>We don&apos;t record who sent a report, and we won&apos;t tell the person who {type === "photo" ? "took the photo" : "wrote the review"}.</p>
      <fieldset>
        <legend className="mb-2 font-semibold">What&apos;s wrong with it?</legend>
        <div className="grid gap-2">
          {Object.entries(REPORT_REASONS[type]).map(([value, label]) => (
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
          onClick={onCancel}
          className="rounded-lg border border-blue-700 px-4 py-2 font-semibold text-blue-700 hover:bg-blue-50 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
