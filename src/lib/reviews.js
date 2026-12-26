// Server-side only: only import this from API routes and server components.
import { SiteError } from "./errors";
import { MAX_COMMENT_LENGTH, REVIEW_QUESTIONS } from "./reviewQuestions";
import { check, supabase } from "./supabase";

const ANSWER_COLUMNS = [...Object.keys(REVIEW_QUESTIONS), "comment"].join(", ");
const PLACE_COLUMNS = "place_id, place_name, place_address, lat, lon";
const MAX_REVIEWS_SHOWN = 50;
const MAX_PROFILE_REVIEWS = 200;
const STARS_TIMEOUT_MS = 3000;

// Each review has the username and picture of whoever wrote it, or null for
// both unless they have a public profile.
export async function getPlaceReviews(placeId) {
  return check(
    await supabase()
      .from("public_reviews")
      .select(`id, updated_at, username, avatar_url, ${ANSWER_COLUMNS}`)
      .eq("place_id", placeId)
      .order("updated_at", { ascending: false })
      .limit(MAX_REVIEWS_SHOWN)
  );
}

// The reviews to list on someone's public profile.
export async function getUserReviews(username) {
  return check(
    await supabase()
      .from("public_reviews")
      .select(`id, updated_at, ${PLACE_COLUMNS}, ${ANSWER_COLUMNS}`)
      .eq("username", username)
      .order("updated_at", { ascending: false })
      .limit(MAX_PROFILE_REVIEWS)
  );
}

// Adds each place's star ratings as { overall, physical, sensory, total }, or
// null if nobody has rated it yet. A rating is null if nobody answered its
// questions, overall needs both of the others, and total counts the reviews.
// If they can't be loaded the places are returned without them, so that a
// problem with ratings never hides the places.
export async function addStars(places) {
  if (places.length === 0) return places;
  try {
    const rows = check(
      await supabase()
        .rpc("get_place_stars", { place_ids: places.map((place) => place.id) })
        .abortSignal(AbortSignal.timeout(STARS_TIMEOUT_MS))
    );
    const stars = Object.fromEntries(rows.map(({ place_id, ...ratings }) => [place_id, ratings]));
    return places.map((place) => ({ ...place, stars: stars[place.id] ?? null }));
  } catch (error) {
    if (error instanceof SiteError) return places;
    throw error;
  }
}

// Row level security limits the next two to the signed-in person's own reviews.
export async function getOwnReview(getToken, placeId) {
  return check(
    await supabase(getToken).from("reviews").select(ANSWER_COLUMNS).eq("place_id", placeId).maybeSingle()
  );
}

export async function getOwnReviews(getToken) {
  return check(
    await supabase(getToken)
      .from("reviews")
      .select(`id, updated_at, hidden, ${PLACE_COLUMNS}, ${ANSWER_COLUMNS}`)
      .order("updated_at", { ascending: false })
  );
}

// Returns the answers ready to save, or throws if any are not allowed.
export function parseAnswers(body) {
  const answers = {};
  for (const [key, { answers: allowed }] of Object.entries(REVIEW_QUESTIONS)) {
    const value = body?.[key] || null;
    if (value !== null && !(typeof value === "string" && Object.hasOwn(allowed, value))) {
      throw new SiteError("One of the answers is not valid.", 400);
    }
    answers[key] = value;
  }

  const comment = typeof body?.comment === "string" ? body.comment.trim() : "";
  if (comment.length > MAX_COMMENT_LENGTH) {
    throw new SiteError(`Please keep your comment under ${MAX_COMMENT_LENGTH} characters.`, 400);
  }
  answers.comment = comment || null;

  if (Object.values(answers).every((value) => value === null)) {
    throw new SiteError("Please answer at least one question or write a comment.", 400);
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
