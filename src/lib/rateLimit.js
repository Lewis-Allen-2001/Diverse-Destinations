// Limits how often one visitor can use the parts of the site that are open to
// everyone. Search shares one daily Geoapify allowance: a new search costs up
// to 2 credits, so one visitor searching all day at this limit uses about
// 2,880 of the 3,000 free daily credits.
const LIMITS = { search: 60, report: 10, photo: 10 };
const WINDOW_MS = 60 * 60 * 1000;

// Kept in memory: it resets on restart, and each server instance counts
// separately. Use a shared store such as Redis if stricter limits are needed.
const visitors = new Map();

// Returns null if the request is allowed, or a 429 response if it is not.
export function checkRateLimit(request, kind = "search") {
  const now = Date.now();
  for (const [key, visitor] of visitors) {
    if (visitor.resetAt <= now) visitors.delete(key);
  }

  // Set by the host (Vercel, for example), not by the visitor.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const key = `${kind} ${ip}`;
  const visitor = visitors.get(key) ?? { count: 0, resetAt: now + WINDOW_MS };
  visitor.count += 1;
  visitors.set(key, visitor);
  if (visitor.count <= LIMITS[kind]) return null;

  const seconds = Math.ceil((visitor.resetAt - now) / 1000);
  const minutes = Math.ceil(seconds / 60);
  return Response.json(
    { error: `You've reached the ${kind} limit. Please try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.` },
    { status: 429, headers: { "Retry-After": String(seconds) } }
  );
}
