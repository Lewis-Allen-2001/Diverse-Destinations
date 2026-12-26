"use client";

import { useAuth, useClerk } from "@clerk/nextjs";
import { useId, useState } from "react";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/photoRules";
import { shrinkPicture } from "@/lib/preparePicture";
import { useAction } from "@/lib/useAction";
import Modal from "./modal";

const FIELD = "w-full rounded-lg border border-gray-500 px-3 py-2 focus:outline-hidden focus:ring-2 focus:ring-blue-600";

export default function AddPhotoButton({ place }) {
  const { isSignedIn } = useAuth();
  const { openSignIn } = useClerk();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);

  function handleClick() {
    if (isSignedIn === false) {
      const thisPage = window.location.href;
      openSignIn({ fallbackRedirectUrl: thisPage, signUpFallbackRedirectUrl: thisPage });
      return;
    }
    setOpen(true);
  }

  return (
    <>
      {!sent && (
        <button
          type="button"
          onClick={handleClick}
          className="text-left text-blue-700 font-semibold underline focus:outline-hidden focus:ring-2 focus:ring-blue-600"
        >
          Add a photo<span className="sr-only"> of {place.name}</span>
        </button>
      )}
      <p role="status" className="font-semibold">
        {sent && "Thank you. Your photo will show here once we've checked it."}
      </p>
      {open && (
        <Modal title={`Add a photo of ${place.name}`} onClose={() => setOpen(false)}>
          <PhotoForm
            placeId={place.id}
            onCancel={() => setOpen(false)}
            onSent={() => {
              setSent(true);
              setOpen(false);
            }}
          />
        </Modal>
      )}
    </>
  );
}

function PhotoForm({ placeId, onCancel, onSent }) {
  const id = useId();
  const { busy, error, run } = useAction();

  function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    run(async () => {
      form.set("photo", await shrinkPicture(form.get("photo")));
      form.set("placeId", placeId);
      const response = await fetch("/api/photos", { method: "POST", body: form }).catch(() => null);
      const data = await response?.json().catch(() => null);
      if (!response?.ok) throw new Error(data?.error ?? "We couldn't send your photo. Please try again.");
      onSent();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid min-w-0 gap-4">
      <p>
        Show the outside or the entrance, so that people know what to look for. Please use a photo you took yourself,
        without anyone&apos;s face in it.
      </p>
      <div>
        <label htmlFor={`${id}-photo`} className="mb-1 block font-semibold">Photo</label>
        <input
          id={`${id}-photo`}
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          className={FIELD}
        />
      </div>
      <div>
        <label htmlFor={`${id}-description`} className="mb-1 block font-semibold">What does it show?</label>
        <input
          id={`${id}-description`}
          name="description"
          type="text"
          required
          maxLength={MAX_DESCRIPTION_LENGTH}
          aria-describedby={`${id}-hint`}
          className={FIELD}
        />
        <p id={`${id}-hint`} className="mt-1 text-sm text-gray-700">
          For people who can&apos;t see it. For example: a blue shop front with a ramp on the left.
        </p>
      </div>
      <p className="text-sm text-gray-700">
        We check photos before they go on the site. They don&apos;t show who sent them.
      </p>
      <p role="alert" className="font-semibold text-red-800">{error}</p>
      <div className="flex flex-wrap gap-4">
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800 disabled:bg-gray-600 focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
        >
          Send photo
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-blue-700 px-4 py-2 font-semibold text-blue-700 hover:bg-blue-50 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
