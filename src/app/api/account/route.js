import { auth, reverificationErrorResponse } from "@clerk/nextjs/server";
import { deleteAccount } from "@/lib/account";
import { asSignedIn } from "@/lib/signedIn";

// Deletes the signed-in person's account and everything they've saved.
export function DELETE(request) {
  return asSignedIn(request, async (getToken) => {
    const { userId, has } = await auth();
    // Unless they signed in within the last 10 minutes, this makes Clerk ask
    // for their password or an emailed code first.
    if (!has({ reverification: "strict" })) return reverificationErrorResponse("strict");

    await deleteAccount(getToken, userId);
  });
}
