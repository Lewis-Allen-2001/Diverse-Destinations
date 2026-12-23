// Server-side only: only import this from API routes and server components.
import { createClient } from "@supabase/supabase-js";
import { MAX_COMMENT_LENGTH, REVIEW_QUESTIONS } from "./reviewQuestions";

const ANSWER_COLUMNS = [...Object.keys(REVIEW_QUESTIONS), "comment"].join(", ");
const MAX_REVIEWS_SHOWN = 50;
const STARS_TIMEOUT_MS = 3000;

export class ReviewsError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// Without getToken this acts as a signed-out visitor. With it, Supabase sees
// the person's Clerk session and its row level security rules apply to them.
function supabase(getToken) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new ReviewsError("Reviews are not set up yet. Add the Supabase settings to .env.local.", 503);
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(getToken && { accessToken: () => getToken() }),
  });
}

function check({ data, error }) {
  if (error) {
    console.error(`Supabase error ${error.code}: ${error.message}`);
    throw new ReviewsError("Something went wrong with reviews. Please try again.", 502);
  }
  return data;
}

export async function getPlaceReviews(placeId) {
  return check(
    await supabase()
      .from("reviews")
      .select(`id, updated_at, ${ANSWER_COLUMNS}`)
      .eq("place_id", placeId)
      .order("updated_at", { ascending: false })
      .limit(MAX_REVIEWS_SHOWN)
  );
}

// Returns { [placeId]: { overall, physical, sensory, total } } for the places
// that have been rated. A rating is null if nobody answered its questions,
// overall needs both of the others, and total is the number of reviews.
export async function getPlaceStars(placeIds) {
  if (placeIds.length === 0) return {};
  const rows = check(
    await supabase()
      .rpc("get_place_stars", { place_ids: placeIds })
      .abortSignal(AbortSignal.timeout(STARS_TIMEOUT_MS))
  );
  return Object.fromEntries(rows.map(({ place_id, ...stars }) => [place_id, stars]));
}

// Row level security limits this to the signed-in person's own review.
export async function getOwnReview(getToken, placeId) {
  return check(
    await supabase(getToken).from("reviews").select(ANSWER_COLUMNS).eq("place_id", placeId).maybeSingle()
  );
}

// Returns the answers ready to save, or throws if any are not allowed.
export function parseAnswers(body) {
  const answers = {};
  for (const [key, { answers: allowed }] of Object.entries(REVIEW_QUESTIONS)) {
    const value = body?.[key] || null;
    if (value !== null && !(typeof value === "string" && Object.hasOwn(allowed, value))) {
      throw new ReviewsError("One of the answers is not valid.", 400);
    }
    answers[key] = value;
  }

  const comment = typeof body?.comment === "string" ? body.comment.trim() : "";
  if (comment.length > MAX_COMMENT_LENGTH) {
    throw new ReviewsError(`Please keep your comment under ${MAX_COMMENT_LENGTH} characters.`, 400);
  }
  answers.comment = comment || null;

  if (Object.values(answers).every((value) => value === null)) {
    throw new ReviewsError("Please answer at least one question or write a comment.", 400);
  }
  return answers;
}

// Adds a review, or replaces the one this person already left for the place.
export async function saveReview(getToken, place, answers) {
  check(
    await supabase(getToken)
      .from("reviews")
      .upsert(
        {
          place_id: place.id,
          place_name: place.name,
          place_address: place.address,
          lat: place.lat,
          lon: place.lon,
          ...answers,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,place_id" }
      )
  );
}

export async function deleteReview(getToken, placeId) {
  check(await supabase(getToken).from("reviews").delete().eq("place_id", placeId));
}
