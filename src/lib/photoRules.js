// Must match the check on public.place_photos in supabase/migrations.
export const MAX_DESCRIPTION_LENGTH = 200;

export function isPhotoId(value) {
  return typeof value === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value);
}
