// Server-side only: for API routes that need someone to be signed in.
import { auth } from "@clerk/nextjs/server";
import { errorResponse } from "./errors";

// Runs the action for the signed-in person, giving it their getToken and the
// JSON or form they sent. The action can return a response, or nothing if it worked.
export async function asSignedIn(request, action) {
  const { userId, getToken } = await auth();
  if (!userId) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }

  const isForm = request.headers.get("content-type")?.startsWith("multipart/form-data");
  const body = await (isForm ? request.formData() : request.json()).catch(() => null);
  try {
    return (await action(getToken, body)) ?? Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
