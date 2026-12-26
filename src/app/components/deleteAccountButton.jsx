"use client";

import { useClerk, useReverification } from "@clerk/nextjs";
import { isReverificationCancelledError } from "@clerk/nextjs/errors";
import { useRef } from "react";
import { useAction } from "@/lib/useAction";

const SIGN_OUT_TIMEOUT_MS = 5000;

const RED_BUTTON =
  "border border-red-800 text-red-800 font-semibold py-2 px-4 rounded-lg hover:bg-red-50 disabled:border-gray-600 disabled:text-gray-600 focus:outline-hidden focus:ring-2 focus:ring-red-800";

export default function DeleteAccountButton() {
  const { signOut } = useClerk();
  const dialog = useRef(null);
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

    let leaving = false;
    function leave() {
      if (leaving) return;
      leaving = true;
      // A full page load rather than router.replace(), so that nothing of
      // theirs is kept in memory.
      window.location.replace("/goodbye");
    }

    // Clerk's browser script doesn't know the account has gone, so sign out
    // too. The account is already deleted, so carry on if that fails or hangs.
    const timeout = new Promise((resolve) => setTimeout(resolve, SIGN_OUT_TIMEOUT_MS));
    await Promise.race([signOut(leave), timeout]).catch(() => {});
    leave();
    return "Your account has been deleted.";
  }

  function handleConfirm() {
    dialog.current.close();
    run(deleteAccount);
  }

  return (
    <>
      <button type="button" disabled={busy} onClick={() => dialog.current.showModal()} className={RED_BUTTON}>
        Delete my account
      </button>
      <p role="status" className={message ? "mt-3 font-semibold" : ""}>{message}</p>
      <p role="alert" className={error ? "mt-3 font-semibold text-red-800" : ""}>{error}</p>

      <dialog
        ref={dialog}
        aria-labelledby="delete-title"
        aria-describedby="delete-description"
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg bg-white p-6 text-gray-900 shadow-lg backdrop:bg-black/60"
      >
        <h3 id="delete-title" className="text-2xl font-bold">Are you sure you want to delete your account?</h3>
        <div id="delete-description">
          <p className="mt-4">If you do:</p>
          <ul className="mt-2 list-disc space-y-2 pl-6">
            <li>Your profile and picture will be deleted, and someone else could take your username.</li>
            <li>All your reviews will be deleted, and will stop counting towards star ratings.</li>
            <li>Your photos of places will be deleted.</li>
            <li>Your list of favourites will be deleted.</li>
            <li>You&apos;ll be signed out, and won&apos;t be able to sign in to this account again.</li>
          </ul>
          <p className="mt-4 font-semibold">This can&apos;t be undone.</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => dialog.current.close()}
            className="bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-800 focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
          >
            Keep my account
          </button>
          <button type="button" onClick={handleConfirm} className={RED_BUTTON}>
            Yes, delete my account
          </button>
        </div>
      </dialog>
    </>
  );
}
