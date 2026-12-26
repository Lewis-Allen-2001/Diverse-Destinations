import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { getAdminQueue } from "@/lib/admin";
import { SiteError } from "@/lib/errors";
import AdminQueue from "../components/adminQueue";

export const metadata = { title: "Admin", robots: { index: false } };

async function loadQueue() {
  const { getToken } = await auth();
  try {
    return { queue: await getAdminQueue(getToken) };
  } catch (error) {
    if (error instanceof SiteError) return { error: error.message };
    throw error;
  }
}

// src/proxy.ts makes sure people are signed in. Anyone who isn't an admin sees
// the "Page not found" page.
export default async function Admin() {
  const { queue, error } = await loadQueue();
  if (!queue && !error) notFound();

  return (
    <main className="bg-gradient-to-r from-purple-700 via-pink-700 to-red-700 min-h-screen py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-center text-4xl font-bold text-white">Admin</h1>
        {error ? (
          <p role="alert" className="bg-white p-6 rounded-lg shadow-lg font-semibold text-red-800">{error}</p>
        ) : (
          <AdminQueue queue={queue} />
        )}
      </div>
    </main>
  );
}
