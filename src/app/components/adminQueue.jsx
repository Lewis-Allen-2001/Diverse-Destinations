"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { callApi } from "@/lib/callApi";
import { REPORT_REASONS } from "@/lib/reportReasons";
import { useAction } from "@/lib/useAction";
import { ADMIN_CHANGED } from "./adminLink";
import Avatar from "./avatar";
import ReviewAnswers from "./reviewAnswers";

const BUTTON = "rounded-lg border px-4 py-2 font-semibold focus:outline-hidden focus:ring-2 disabled:border-gray-600 disabled:text-gray-600";
const KEEP = `${BUTTON} border-blue-700 text-blue-700 hover:bg-blue-50 focus:ring-blue-600`;
const REMOVE = `${BUTTON} border-red-800 text-red-800 hover:bg-red-50 focus:ring-red-800`;

// Everything an admin can deal with. queue comes from private.admin_queue in
// supabase/migrations.
export default function AdminQueue({ queue }) {
  const router = useRouter();
  const result = useRef(null);
  const { busy, message, error, run } = useAction();

  async function act(action, id, done, question) {
    if (question && !window.confirm(question)) return;
    await run(async () => {
      await callApi("/api/admin", { method: "POST", body: { action, id } });
      return done;
    });
    window.dispatchEvent(new Event(ADMIN_CHANGED));
    router.refresh();
    // The button that was pressed is about to go.
    result.current.focus();
  }

  const removePhoto = (photo) =>
    act("remove-photo", photo.id, "Photo deleted.", `Delete this photo of ${photo.place_name} for good?`);

  const { reportedReviews, reportedPhotos, newPhotos, hiddenReviews, hiddenProfiles } = queue;
  return (
    <>
      <div ref={result} tabIndex={-1} className="rounded-lg focus:outline-hidden focus:ring-4 focus:ring-white">
        <p role="status" className={message ? "rounded-lg bg-white p-4 font-semibold text-gray-900" : ""}>{message}</p>
        <p role="alert" className={error ? "rounded-lg bg-white p-4 font-semibold text-red-800" : ""}>{error}</p>
      </div>

      <Section title="Reported reviews" empty="No reported reviews." items={reportedReviews}>
        {(review) => (
          <>
            <h3 className="text-xl font-bold">{review.place_name}</h3>
            <p>{review.place_address}</p>
            <div className="mt-2 flex items-center gap-2">
              {review.username ? (
                <><Avatar url={review.avatar_url} username={review.username} /> {review.username}</>
              ) : (
                "Anonymous"
              )}
            </div>
            <ReviewAnswers review={review} />
            {review.hidden && <p className="mt-2 font-semibold">This review is already hidden.</p>}
            <Reports type="review" reports={review.reports} />
            <Buttons>
              <button type="button" disabled={busy} className={KEEP} onClick={() => act("keep-review", review.id, "Reports cleared. The review is unchanged.")}>
                Nothing wrong with it<About>the review of {review.place_name}</About>
              </button>
              {!review.hidden && (
                <button type="button" disabled={busy} className={REMOVE} onClick={() => act("hide-review", review.id, "Review hidden.")}>
                  Hide review<About>of {review.place_name}</About>
                </button>
              )}
              {review.username && (
                <button type="button" disabled={busy} className={REMOVE} onClick={() => act("hide-profile", review.username, `${review.username}'s username and picture are hidden.`)}>
                  Hide username and picture<About>of {review.username}</About>
                </button>
              )}
            </Buttons>
          </>
        )}
      </Section>

      <Section title="Reported photos" empty="No reported photos." items={reportedPhotos}>
        {(photo) => (
          <>
            <Photo photo={photo} />
            <Reports type="photo" reports={photo.reports} />
            <Buttons>
              <button type="button" disabled={busy} className={KEEP} onClick={() => act("keep-photo", photo.id, "Reports cleared. The photo is unchanged.")}>
                Nothing wrong with it<About>the photo of {photo.place_name}</About>
              </button>
              <button type="button" disabled={busy} className={REMOVE} onClick={() => removePhoto(photo)}>
                Delete photo<About>of {photo.place_name}</About>
              </button>
            </Buttons>
          </>
        )}
      </Section>

      <Section title="New photos to check" empty="No new photos." items={newPhotos}>
        {(photo) => (
          <>
            <Photo photo={photo} />
            <Buttons>
              <button type="button" disabled={busy} className={KEEP} onClick={() => act("approve-photo", photo.id, "Photo is now on the site.")}>
                Put on the site<About>: photo of {photo.place_name}</About>
              </button>
              <button type="button" disabled={busy} className={REMOVE} onClick={() => removePhoto(photo)}>
                Delete photo<About>of {photo.place_name}</About>
              </button>
            </Buttons>
          </>
        )}
      </Section>

      {hiddenReviews.length > 0 && (
        <Section title="Hidden reviews" items={hiddenReviews}>
          {(review) => (
            <>
              <h3 className="text-xl font-bold">{review.place_name}</h3>
              <p className="whitespace-pre-line">{review.comment ?? "No comment, only answers."}</p>
              <Buttons>
                <button type="button" disabled={busy} className={KEEP} onClick={() => act("show-review", review.id, "Review is back on the site.")}>
                  Show again<About>: review of {review.place_name}</About>
                </button>
              </Buttons>
            </>
          )}
        </Section>
      )}

      {hiddenProfiles.length > 0 && (
        <Section title="Hidden profiles" items={hiddenProfiles}>
          {(profile) => (
            <>
              <h3 className="text-xl font-bold">{profile.id}</h3>
              <Buttons>
                <button type="button" disabled={busy} className={KEEP} onClick={() => act("show-profile", profile.id, `${profile.id}'s profile can be seen again.`)}>
                  Show again<About>: {profile.id}</About>
                </button>
              </Buttons>
            </>
          )}
        </Section>
      )}
    </>
  );
}

function Section({ title, empty, items, children }) {
  return (
    <section className="rounded-lg bg-white p-6 text-gray-900 shadow-lg">
      <h2 className="mb-4 text-2xl font-bold">{title}{items.length > 0 && ` (${items.length})`}</h2>
      {items.length === 0 && <p>{empty}</p>}
      <ul className="grid gap-4">
        {items.map((item) => (
          <li key={item.id} className="min-w-0 break-words rounded-lg border border-gray-300 p-4">{children(item)}</li>
        ))}
      </ul>
    </section>
  );
}

function Photo({ photo }) {
  return (
    <>
      <h3 className="text-xl font-bold">{photo.place_name}</h3>
      <Image
        src={`/api/photos/${photo.id}`}
        alt={photo.description}
        width={800}
        height={600}
        unoptimized
        className="mt-2 max-h-96 w-full rounded-lg bg-gray-200 object-contain"
      />
      <p className="mt-2"><strong>Description:</strong> {photo.description}</p>
    </>
  );
}

function Reports({ type, reports }) {
  return (
    <div className="mt-3 rounded-lg bg-yellow-50 p-3">
      <h4 className="font-bold">What people said</h4>
      <ul className="list-disc pl-6">
        {reports.map((report) => (
          <li key={report.id}>
            {REPORT_REASONS[type][report.reason]}
            {report.details && <span className="whitespace-pre-line">: {report.details}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

const Buttons = ({ children }) => <div className="mt-4 flex flex-wrap gap-3">{children}</div>;

// Finishes a button's name for screen readers.
const About = ({ children }) => <span className="sr-only"> {children}</span>;
