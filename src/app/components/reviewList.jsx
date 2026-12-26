import Link from "next/link";
import { mapUrl } from "@/lib/format";
import ReportButton from "./reportButton";
import ReviewAnswers from "./reviewAnswers";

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
          <ReviewAnswers review={review} />
          {review.hidden && (
            <p className="mt-2 rounded-lg bg-yellow-50 p-3 font-semibold">
              We&apos;ve hidden this review because we think it breaks our <Link href="/terms" className={LINK}>terms</Link>.
              Only you can see it here. The terms say what to do if you think we got it wrong.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            {canEdit && (
              <Link href={`/reviewbiz?place=${review.place_id}`} className={LINK}>
                Edit review<span className="sr-only"> of {review.place_name}</span>
              </Link>
            )}
            <a href={mapUrl(review)} target="_blank" rel="noopener noreferrer" className={LINK}>
              View map<span className="sr-only"> of {review.place_name} (opens in a new tab)</span>
            </a>
            {!canEdit && <div className="text-sm"><ReportButton type="review" id={review.id} about={`the review of ${review.place_name}`} /></div>}
          </div>
        </li>
      ))}
    </ul>
  );
}
