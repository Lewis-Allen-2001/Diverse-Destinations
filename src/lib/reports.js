// Server-side only: only import this from API routes and server components.
import { SiteError } from "./errors";
import { MAX_REPORT_LENGTH, REPORT_REASONS } from "./reportReasons";
import { check, supabase } from "./supabase";

const NOT_ALLOWED = "42501";
const REVIEW_GONE = "23503";

// Returns the report ready to save, or throws if it isn't valid.
export function parseReport(reviewId, body) {
  if (!/^[1-9]\d{0,17}$/.test(reviewId)) throw new SiteError("Invalid review.", 400);
  if (typeof body?.reason !== "string" || !Object.hasOwn(REPORT_REASONS, body.reason)) {
    throw new SiteError("Please choose a reason.", 400);
  }
  const details = typeof body.details === "string" ? body.details.trim() : "";
  if (details.length > MAX_REPORT_LENGTH) {
    throw new SiteError(`Please keep it under ${MAX_REPORT_LENGTH} characters.`, 400);
  }
  return { review_id: reviewId, reason: body.reason, details: details || null };
}

// Saved as a signed-out visitor even if they're signed in, because we tell
// people that reports don't say who sent them.
export async function saveReport(report) {
  const result = await supabase().from("reports").insert(report);
  if ([NOT_ALLOWED, REVIEW_GONE].includes(result.error?.code)) {
    throw new SiteError("That review isn't on the site any more.", 404);
  }
  check(result);
}
