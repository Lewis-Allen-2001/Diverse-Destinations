import { auth } from "@clerk/nextjs/server";
import { isPhotoId } from "@/lib/photoRules";
import { getApprovedPhotoFile, getPhotoFile } from "@/lib/photos";

function send(file, cacheControl) {
  return new Response(file, {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": cacheControl, "X-Content-Type-Options": "nosniff" },
  });
}

// GET /api/photos/<id>. Approved photos are open to everyone. Until then, only
// the person who sent it can see it.
export async function GET(_request, { params }) {
  const { id } = await params;
  if (!isPhotoId(id)) return new Response(null, { status: 404 });

  const approved = await getApprovedPhotoFile(id);
  if (approved) return send(approved, "public, max-age=3600");

  const { userId, getToken } = await auth();
  const own = userId ? await getPhotoFile(id, getToken) : null;
  return own ? send(own, "private, no-store") : new Response(null, { status: 404 });
}
