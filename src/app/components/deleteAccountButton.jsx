"use client";

import { useReverification } from "@clerk/nextjs";
import { isReverificationCancelledError } from "@clerk/nextjs/errors";
import { useAction } from "@/lib/useAction";

export default function DeleteAccountButton() {
  // If the server needs to be sure it's them, this opens Clerk's pop-up and
  // then sends the request again.
  const sendRequest = useReverification(() => fetch("/api/account", { method: "DELETE" }));
  const { busy, message, error, run } = useAction();

  async function deleteAccount() {
    let result;
    try {
      result = await sendRequest();
    } catch (err) {
      if (isReverificationCancelledError(err)) return "Nothing has been deleted.";
      throw new Error("Something went wrong. Please check your connection and try again.");
    }
    if (!result.ok) throw new Error(result.error);

    // A full page load rather than router.replace(), so that nothing of theirs
    // is kept in memory and Clerk notices the account has gone.
    window.location.replace("/goodbye");
    return "Your account has been deleted.";
  }

  function handleClick() {
    if (window.confirm("Delete your account, profile, reviews and favourites? This can't be undone.")) {
      run(deleteAccount);
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={handleClick}
        className="border border-red-800 text-red-800 font-semibold py-2 px-4 rounded-lg hover:bg-red-50 disabled:border-gray-600 disabled:text-gray-600 focus:outline-none focus:ring-2 focus:ring-red-800"
      >
        Delete my account
      </button>
      <p role="status" className={message ? "mt-3 font-semibold" : ""}>{message}</p>
      <p role="alert" className={error ? "mt-3 font-semibold text-red-800" : ""}>{error}</p>
    </>
  );
}
