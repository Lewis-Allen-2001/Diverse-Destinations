"use client";

import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";
import { callApi } from "@/lib/callApi";
import { cropPicture } from "@/lib/preparePicture";
import { useAction } from "@/lib/useAction";
import Avatar from "./avatar";

const OUTLINE_BUTTON =
  "border border-blue-700 text-blue-700 font-semibold py-2 px-4 rounded-lg hover:bg-blue-50 focus:outline-hidden focus:ring-2 focus:ring-blue-600";

function saveProfile(profile) {
  return callApi("/api/profile", { method: "PUT", body: profile });
}

function Feedback({ message, error }) {
  return (
    <>
      <p role="status" className={message ? "mt-3 font-semibold" : ""}>{message}</p>
      <p role="alert" className={error ? "mt-3 font-semibold text-red-800" : ""}>{error}</p>
    </>
  );
}

// profile is { username, isPublic, hidden }, or null if they haven't made one.
export default function ProfileForm({ profile }) {
  const { user } = useUser();
  const [saved, setSaved] = useState(profile);
  const [username, setUsername] = useState(profile?.username ?? "");
  const [isPublic, setIsPublic] = useState(profile?.isPublic ?? false);
  const picture = useAction();
  const form = useAction();
  const busy = picture.busy || form.busy;

  function handleSubmit(event) {
    event.preventDefault();
    form.run(async () => {
      const next = { ...saved, username, isPublic };
      await saveProfile(next);
      setSaved(next);
      return isPublic ? "Saved. Your profile is public." : "Saved. Your reviews are anonymous.";
    });
  }

  // Leave out the file to remove the picture.
  function changePicture(file) {
    picture.run(async () => {
      const cropped = file ? await cropPicture(file) : null;
      try {
        await user.setProfileImage({ file: cropped });
      } catch (err) {
        throw new Error(err.errors?.[0]?.longMessage ?? "We couldn't change your picture. Please try again.");
      }

      // Saving the profile again gives it the new picture.
      if (saved) {
        await saveProfile(saved).catch(() => {
          throw new Error("Your profile still has the old picture. Please choose Save profile to update it.");
        });
      }
      return file ? "Your picture has been changed." : "Your picture has been removed.";
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6">
      <div className="flex items-center gap-4">
        <Avatar username={username} url={user?.hasImage ? user.imageUrl : null} size={80} />
        <div className="min-w-0">
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <input
              id="picture"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={busy || !user}
              onChange={(event) => {
                const [file] = event.target.files;
                event.target.value = "";
                if (file) changePicture(file);
              }}
              className="peer sr-only"
            />
            <label
              htmlFor="picture"
              className={`${OUTLINE_BUTTON} cursor-pointer peer-focus:ring-2 peer-focus:ring-blue-600 peer-disabled:border-gray-600 peer-disabled:text-gray-600`}
            >
              {user?.hasImage ? "Change picture" : "Add a picture"}
            </label>
            {user?.hasImage && (
              <button
                type="button"
                disabled={busy}
                onClick={() => changePicture()}
                className={`${OUTLINE_BUTTON} disabled:border-gray-600 disabled:text-gray-600`}
              >
                Remove picture
              </button>
            )}
          </div>
          <Feedback {...picture} />
        </div>
      </div>

      <div>
        <label htmlFor="username" className="block font-semibold mb-1">Username</label>
        <input
          id="username"
          type="text"
          required
          minLength={3}
          maxLength={20}
          pattern="[a-z0-9_\-]*"
          title="Use only letters, numbers, - and _"
          autoComplete="nickname"
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby="username-hint"
          value={username}
          onChange={(event) => setUsername(event.target.value.toLowerCase())}
          className="w-full max-w-sm border border-gray-500 rounded-lg py-2 px-3 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
        />
        <p id="username-hint" className="mt-1 text-sm text-gray-700">
          3 to 20 characters. You can use letters, numbers, - and _.
        </p>
      </div>

      <div>
        <label className="flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(event) => setIsPublic(event.target.checked)}
            aria-describedby="public-hint"
            className="h-5 w-5 shrink-0"
          />
          Make my profile public
        </label>
        <p id="public-hint" className="mt-1 text-sm text-gray-700">
          All your reviews, including past ones, will show your username and picture. Anyone can open your profile
          to see every place you&apos;ve reviewed. While this is off, your reviews are anonymous.
        </p>
      </div>

      {saved?.hidden && (
        <p className="font-semibold">
          The people who run this site have hidden your profile, so your reviews are anonymous for now.
        </p>
      )}

      <div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="submit"
            disabled={busy}
            className="bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-800 disabled:bg-gray-600 focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
          >
            Save profile
          </button>
          {saved?.isPublic && !saved.hidden && (
            <Link
              href={`/users/${saved.username}`}
              className="text-blue-700 font-semibold underline focus:outline-hidden focus:ring-2 focus:ring-blue-600"
            >
              View my public profile
            </Link>
          )}
        </div>
        <Feedback {...form} />
      </div>
    </form>
  );
}
