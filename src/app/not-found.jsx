import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="bg-gradient-to-r from-purple-700 via-pink-700 to-red-700 min-h-screen py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white text-gray-900 p-6 rounded-lg shadow-lg">
        <h1 className="mb-4 text-4xl font-bold">Page not found</h1>
        <p>This page doesn&apos;t exist, or it isn&apos;t public any more.</p>
        <Link
          href="/locations"
          className="mt-6 inline-block text-blue-700 font-semibold underline focus:outline-hidden focus:ring-2 focus:ring-blue-600"
        >
          Find a place
        </Link>
      </div>
    </main>
  );
}
