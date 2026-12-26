// Server-side only: only import this from API routes.
import { errorResponse, SiteError } from "./errors";
import { isPhotoId } from "./photoRules";
import { checkRateLimit } from "./rateLimit";
import { MAX_REPORT_LENGTH, REPORT_REASONS } from "./reportReasons";
import { check, supabase } from "./supabase";

const NOT_ALLOWED = "42501";
const ALREADY_GONE = "23503";

const isReviewId = (id) => /^[1-9]\d{0,17}$/.test(id);

// Returns the report ready to save, or throws if it isn't valid. type is
// "review" or "photo".
function parseReport(type, id, body) {
  if (!(type === "photo" ? isPhotoId(id) : isReviewId(id))) throw new SiteError(`Invalid ${type}.`, 400);
  if (typeof body?.reason !== "string" || !Object.hasOwn(REPORT_REASONS[type], body.reason)) {
    throw new SiteError("Please choose a reason.", 400);
  }
  const details = typeof body.details === "string" ? body.details.trim() : "";
  if (details.length > MAX_REPORT_LENGTH) {
    throw new SiteError(`Please keep it under ${MAX_REPORT_LENGTH} characters.`, 400);
  }
  return { [`${type}_id`]: id, reason: body.reason, details: details || null };
}

// Saved as a signed-out visitor even if they're signed in, because we tell
// people that reports don't say who sent them.
async function saveReport(type, report) {
  const result = await supabase().from("reports").insert(report);
  if ([NOT_ALLOWED, ALREADY_GONE].includes(result.error?.code)) {
    throw new SiteError(`That ${type} isn't on the site any more.`, 404);
  }
  check(result);
}

export async function receiveReport(request, type, id) {
  const body = await request.json().catch(() => null);
  try {
    const report = parseReport(type, id, body);
    const limited = checkRateLimit(request, "report");
    if (limited) return limited;
    await saveReport(type, report);
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
