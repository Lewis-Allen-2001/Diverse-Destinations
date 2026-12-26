import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import AdminLink from "./adminLink";

const BUTTON =
  "rounded-lg bg-white px-3 py-1 font-semibold text-blue-800 hover:bg-blue-200 focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-offset-blue-800 focus:ring-white";

export default function Header() {
  return (
    <header className="bg-blue-800 p-2.5">
      {/* Keeps the same height while Clerk loads, so the page doesn't jump. */}
      <div className="flex min-h-8 items-center justify-between gap-3">
        <SignedOut>
          <SignInButton>
            <button type="button" className={BUTTON}>Sign in</button>
          </SignInButton>
          <SignUpButton>
            <button type="button" className={BUTTON}>Sign up</button>
          </SignUpButton>
        </SignedOut>
        <SignedIn>
          <div className="flex flex-wrap items-center gap-3">
            <UserButton userProfileMode="navigation" userProfileUrl="/account" />
            <Link href="/account" className={BUTTON}>My account</Link>
            <AdminLink className={BUTTON} />
          </div>
        </SignedIn>
      </div>
    </header>
  );
}
