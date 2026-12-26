import Link from "next/link";
import { mapUrl, monthAndYear } from "@/lib/format";
import { REVIEW_QUESTIONS } from "@/lib/reviewQuestions";
import ReportButton from "./reportButton";

const LINK = "text-blue-700 font-semibold underline focus:outline-hidden focus:ring-2 focus:ring-blue-600";

// One person's reviews. canEdit is for their own account page, where they can
// change them. On their public profile, other people can report them instead.
export default function ReviewList({ reviews, canEdit = false }) {
  return (
    <ul className="grid gap-4">
      {reviews.map((review) => (
        <li key={review.id} className="min-w-0 break-words border border-gray-300 rounded-lg p-4">
          <h3 className="text-xl font-bold">{review.place_name}</h3>
          <p>{review.place_address}</p>
          <dl className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-[max-content_1fr]">
            {Object.entries(REVIEW_QUESTIONS)
              .filter(([key]) => review[key])
              .map(([key, { label, answers }]) => (
                <div key={key} className="contents">
                  <dt className="font-semibold">{label}</dt>
                  <dd>{answers[review[key]]}</dd>
                </div>
              ))}
          </dl>
          {review.comment && <p className="mt-2 whitespace-pre-line">{review.comment}</p>}
          <p className="mt-2 text-sm text-gray-700">{monthAndYear(review.updated_at)}</p>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            {canEdit && (
              <Link href={`/reviewbiz?place=${review.place_id}`} className={LINK}>
                Edit review<span className="sr-only"> of {review.place_name}</span>
              </Link>
            )}
            <a href={mapUrl(review)} target="_blank" rel="noopener noreferrer" className={LINK}>
              View map<span className="sr-only"> of {review.place_name} (opens in a new tab)</span>
            </a>
            {!canEdit && <ReportButton reviewId={review.id} about={`of ${review.place_name}`} />}
          </div>
        </li>
      ))}
    </ul>
  );
}
