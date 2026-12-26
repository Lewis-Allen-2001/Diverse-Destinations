import { doAdminAction, getAdminWaiting } from "@/lib/admin";
import { asSignedIn } from "@/lib/signedIn";

// How many things need looking at, for the menu. Null if they're not an admin.
export function GET(request) {
  return asSignedIn(request, async (getToken) => Response.json({ waiting: await getAdminWaiting(getToken) }));
}

// Does something to a review, photo or profile: { action, id }.
export function POST(request) {
  return asSignedIn(request, doAdminAction);
}
