// Server-side only: only import this from API routes and server components.
import { SiteError } from "./errors";
import { MAX_DESCRIPTION_LENGTH } from "./photoRules";
import { check, supabase } from "./supabase";
import { getWikimediaPhotos } from "./wikimedia";

const BUCKET = "place-photos";
const TIMEOUT_MS = 3000;
const MAX_BYTES = 300 * 1024; // The same as the bucket's own limit.

// Why Supabase can turn a photo down. The PH ones are our own limits, set in
// supabase/migrations to stay inside its free plan.
const REFUSALS = {
  23505: "You've already sent a photo of this place. To change it, remove it in My account first.",
  PH001: "You have 5 photos waiting to be checked. Please send more once we've looked at those.",
  PH002: "We can't take any more photos at the moment. Sorry about that.",
};

// Approved photos stay in memory for an hour, so that popular ones aren't
// fetched from Supabase for every visitor. Its free plan limits how much we can
// fetch each month. At up to 300 KB each, 200 photos is at most 60 MB.
const KEEP_MS = 60 * 60 * 1000;
const MAX_KEPT = 200;
const kept = new Map();

const fileName = (photoId) => `${photoId}.jpg`;

// Approved photos sent in by visitors, as a Map of place ID to photo.
async function getVisitorPhotos(placeIds) {
  const rows = check(
    await supabase()
      .from("place_photos")
      .select("id, place_id, description")
      .eq("approved", true)
      .in("place_id", placeIds)
      .order("created_at")
      .abortSignal(AbortSignal.timeout(TIMEOUT_MS))
  );
  return new Map(
    rows.map((row) => [row.place_id, { id: row.id, src: `/api/photos/${row.id}`, alt: row.description, credit: { text: "a visitor" } }])
  );
}

async function orNone(promise) {
  try {
    return await promise;
  } catch (error) {
    if (!(error instanceof SiteError)) console.error(`Photos: ${error.message}`);
    return new Map();
  }
}

// Adds a photo to each place, or null if there isn't one. Visitors' photos come
// first because they've been checked. If photos can't be loaded the places are
// returned without them, so that this never stops people searching.
export async function addPhotos(places) {
  if (places.length === 0) return places;
  const links = places.map((place) => place.wiki).filter(Boolean);
  const [visitors, wikimedia] = await Promise.all([
    orNone(getVisitorPhotos(places.map((place) => place.id))),
    orNone(getWikimediaPhotos(links)),
  ]);
  return places.map(({ wiki, ...place }) => {
    const found = wikimedia.get(wiki);
    return { ...place, photo: visitors.get(place.id) ?? (found ? { ...found, alt: `Photo of ${place.name}` } : null) };
  });
}

// Returns the file's bytes and the description, or throws if they aren't valid.
export async function parsePhoto(form) {
  const description = String(form.get("description") ?? "").trim();
  if (!description || description.length > MAX_DESCRIPTION_LENGTH) {
    throw new SiteError(`Please describe the photo in up to ${MAX_DESCRIPTION_LENGTH} characters.`, 400);
  }
  const file = form.get("photo");
  if (!(file instanceof Blob) || file.size === 0) throw new SiteError("Please choose a photo.", 400);
  if (file.size > MAX_BYTES) throw new SiteError("That photo is too big. Please try a smaller one.", 400);

  // The browser always sends a JPEG. Check it's really one.
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
    throw new SiteError("We couldn't open that photo. Please try another one.", 400);
  }
  return { bytes, description };
}

// Saves a photo for checking. It isn't public until it's approved in Supabase.
export async function savePhoto(getToken, place, { bytes, description }) {
  const client = supabase(getToken);
  const result = await client
    .from("place_photos")
    .insert({ place_id: place.id, place_name: place.name, description })
    .select("id")
    .single();
  const refusal = REFUSALS[result.error?.code];
  if (refusal) throw new SiteError(refusal, 409);
  const { id } = check(result);

  const { error } = await client.storage.from(BUCKET).upload(fileName(id), bytes, { contentType: "image/jpeg" });
  if (error) {
    console.error(`Supabase storage: ${error.message}`);
    await client.from("place_photos").delete().eq("id", id);
    throw new SiteError("We couldn't save your photo. Please try again.", 502);
  }
}

export async function getApprovedPhotoFile(photoId) {
  const saved = kept.get(photoId);
  if (saved?.until > Date.now()) return saved.file;

  kept.delete(photoId);
  const file = await getPhotoFile(photoId);
  if (file) {
    if (kept.size >= MAX_KEPT) kept.delete(kept.keys().next().value); // The oldest.
    kept.set(photoId, { file, until: Date.now() + KEEP_MS });
  }
  return file;
}

// Row level security limits the rest to photos that person is allowed to see
// or remove. Without getToken, that's approved ones only.
export async function getPhotoFile(photoId, getToken) {
  const { data } = await supabase(getToken).storage.from(BUCKET).download(fileName(photoId));
  return data;
}

export async function getOwnPhotos(getToken) {
  return check(
    await supabase(getToken)
      .from("place_photos")
      .select("id, place_name, description, approved")
      .order("created_at", { ascending: false })
  );
}

// The rules only let people remove their own files, unless they're an admin.
export async function removePhotoFiles(getToken, photoIds) {
  const { data, error } = await supabase(getToken).storage.from(BUCKET).remove(photoIds.map(fileName));
  if (error) {
    console.error(`Supabase storage: ${error.message}`);
    throw new SiteError("Something went wrong on our side. Please try again.", 502);
  }
  for (const { name } of data) kept.delete(name.replace(".jpg", ""));
}

// The files go first, because the rules look at the rows to see whose they are.
export async function removePhotos(getToken, photoIds) {
  if (photoIds.length === 0) return;
  await removePhotoFiles(getToken, photoIds);
  check(await supabase(getToken).from("place_photos").delete().in("id", photoIds));
}
