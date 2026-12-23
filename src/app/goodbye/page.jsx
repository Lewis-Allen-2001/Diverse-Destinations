import Link from "next/link";
import HomeCountdown from "../components/homeCountdown";

export const metadata = {
  title: "Your account has been deleted | Diverse Destinations",
  robots: { index: false },
};

// Shown after someone deletes their account.
export default function Goodbye() {
  return (
    <main className="bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 min-h-screen py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white text-gray-900 p-6 rounded-lg shadow-lg">
        <h1 className="mb-4 text-4xl font-bold">Your account has been deleted</h1>
        <p>Your profile, reviews and favourites are gone too. You can still search for places without an account.</p>
        <HomeCountdown seconds={10} />
        <Link
          href="/locations"
          className="mt-6 inline-block text-blue-700 font-semibold underline focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          Find a place
        </Link>
      </div>
    </main>
  );
}
