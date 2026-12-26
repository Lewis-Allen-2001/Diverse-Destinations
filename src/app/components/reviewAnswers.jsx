import { monthAndYear } from "@/lib/format";
import { REVIEW_QUESTIONS } from "@/lib/reviewQuestions";

// What someone said about a place.
export default function ReviewAnswers({ review }) {
  return (
    <>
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
    </>
  );
}
