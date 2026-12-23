// Server-side only: only import this from API routes and server components.
import { SiteError } from "./errors";
import { check, supabase } from "./supabase";

const USERNAME = /^[a-z0-9_-]{3,20}$/;
const ALREADY_EXISTS = "23505";

// Names that could be mistaken for the people who run the site.
const RESERVED = new Set([
  "admin",
  "administrator",
  "anonymous",
  "diverse-destinations",
  "diverse_destinations",
  "diversedestinations",
  "moderator",
  "official",
  "staff",
  "support",
]);

// Returns null if nobody has that username or their profile isn't public.
export async function getPublicProfile(username) {
  const name = username.toLowerCase();
  if (!USERNAME.test(name)) return null;
  return check(await supabase().from("profiles").select("username, avatar_url").eq("username", name).maybeSingle());
}

// Row level security limits this to the signed-in person's own profile.
export async function getOwnProfile(getToken) {
  return check(await supabase(getToken).from("profiles").select("username, isPublic:is_public, hidden").maybeSingle());
}

// Returns the profile ready to save, or throws if the username isn't allowed.
export function parseProfile(body) {
  const username = typeof body?.username === "string" ? body.username.trim().toLowerCase() : "";
  if (!USERNAME.test(username)) {
    throw new SiteError("Usernames need 3 to 20 characters, using only letters, numbers, - and _.", 400);
  }
  if (RESERVED.has(username)) {
    throw new SiteError("That username isn't available. Please try another one.", 409);
  }
  return { username, isPublic: body.isPublic === true };
}

// Adds a profile, or changes the one this person already has.
export async function saveProfile(getToken, { username, isPublic, avatarUrl }) {
  const result = await supabase(getToken)
    .from("profiles")
    .upsert(
      { username, is_public: isPublic, avatar_url: avatarUrl, updated_at: new Date().toISOString() },
      { onConflict: "user_id" }
    );
  if (result.error?.code === ALREADY_EXISTS) {
    throw new SiteError("That username is taken. Please try another one.", 409);
  }
  check(result);
}
