// Server-side only: only import this from API routes and server components.
import { SiteError } from "./errors";
import { MAX_DESCRIPTION_LENGTH } from "./photoRules";
import { check, supabase } from "./supabase";
import { getWikimediaPhotos } from "./wikimedia";

const BUCKET = "place-photos";
const TIMEOUT_MS = 3000;
const ALREADY_EXISTS = "23505";
const MAX_BYTES = 2 * 1024 * 1024; // The same as the bucket's own limit.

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
    rows.map((row) => [row.place_id, { src: `/api/photos/${row.id}`, alt: row.description, credit: { text: "a visitor" } }])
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
  if (result.error?.code === ALREADY_EXISTS) {
    throw new SiteError("You've already sent a photo of this place. To change it, remove it in My account first.", 409);
  }
  const { id } = check(result);

  const { error } = await client.storage.from(BUCKET).upload(fileName(id), bytes, { contentType: "image/jpeg" });
  if (error) {
    console.error(`Supabase storage: ${error.message}`);
    await client.from("place_photos").delete().eq("id", id);
    throw new SiteError("We couldn't save your photo. Please try again.", 502);
  }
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

// The files go first, because the rules look at the rows to see whose they are.
export async function removePhotos(getToken, photoIds) {
  if (photoIds.length === 0) return;
  const client = supabase(getToken);
  const { error } = await client.storage.from(BUCKET).remove(photoIds.map(fileName));
  if (error) {
    console.error(`Supabase storage: ${error.message}`);
    throw new SiteError("Something went wrong on our side. Please try again.", 502);
  }
  check(await client.from("place_photos").delete().in("id", photoIds));
}
