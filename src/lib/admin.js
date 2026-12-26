// Server-side only: only import this from API routes and server components.
// Supabase decides who's an admin, using the private.admins table.
import { SiteError } from "./errors";
import { removePhotoFiles } from "./photos";
import { check, supabase } from "./supabase";

const REVIEW_ID = /^[1-9]\d{0,17}$/;
const PHOTO_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const USERNAME = /^[a-z0-9_-]{3,20}$/;

// What admins can do, and what the ID of the thing they do it to looks like.
const ACTIONS = {
  "keep-review": REVIEW_ID,
  "hide-review": REVIEW_ID,
  "show-review": REVIEW_ID,
  "hide-profile": USERNAME,
  "show-profile": USERNAME,
  "approve-photo": PHOTO_ID,
  "keep-photo": PHOTO_ID,
  "remove-photo": PHOTO_ID,
};

// How many things need looking at, or null if this person isn't an admin.
export async function getAdminWaiting(getToken) {
  return check(await supabase(getToken).rpc("admin_waiting"));
}

// What the admin page shows, or null if this person isn't an admin.
export async function getAdminQueue(getToken) {
  return check(await supabase(getToken).rpc("admin_queue"));
}

export async function doAdminAction(getToken, body) {
  const { action, id } = body ?? {};
  if (typeof action !== "string" || !Object.hasOwn(ACTIONS, action) || !ACTIONS[action].test(String(id))) {
    throw new SiteError("That isn't something you can do here.", 400);
  }
  if ((await getAdminWaiting(getToken)) === null) throw new SiteError("Only admins can do that.", 403);

  if (action === "remove-photo") await removePhotoFiles(getToken, [id]);
  const done = check(await supabase(getToken).rpc("admin_act", { action, target: String(id) }));
  if (!done) throw new SiteError("That has already been dealt with. Refresh the page to see what's left.", 404);
}
