// Server-side only: only import this from API routes and server components.
// Row level security limits all of these to the signed-in person's own list.
import { check, supabase } from "./supabase";

const TIMEOUT_MS = 3000;

// Returns the places in the shape that PlaceCard shows, newest first.
export async function getFavourites(getToken) {
  const rows = check(
    await supabase(getToken)
      .from("favourites")
      .select("id:place_id, name:place_name, address:place_address, lat, lon, wiki, kind")
      .order("created_at", { ascending: false })
  );
  return rows.map((place) => ({ ...place, favourite: true }));
}

export async function getFavouriteIds(getToken) {
  const rows = check(
    await supabase(getToken).from("favourites").select("place_id").abortSignal(AbortSignal.timeout(TIMEOUT_MS))
  );
  return new Set(rows.map((row) => row.place_id));
}

export async function addFavourite(getToken, place) {
  check(
    await supabase(getToken)
      .from("favourites")
      .upsert(
        {
          place_id: place.id,
          place_name: place.name,
          place_address: place.address,
          lat: place.lat,
          lon: place.lon,
          wiki: place.wiki,
          kind: place.kind,
        },
        { onConflict: "user_id,place_id", ignoreDuplicates: true }
      )
  );
}

export async function removeFavourite(getToken, placeId) {
  check(await supabase(getToken).from("favourites").delete().eq("place_id", placeId));
}
