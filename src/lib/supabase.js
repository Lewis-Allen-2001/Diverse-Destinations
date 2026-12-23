// Server-side only: only import this from API routes and server components.
import { createClient } from "@supabase/supabase-js";
import { SiteError } from "./errors";

// Without getToken this acts as a signed-out visitor. With it, Supabase sees
// the person's Clerk session and its row level security rules apply to them.
export function supabase(getToken) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new SiteError("Reviews and accounts are not set up yet. Add the Supabase settings to .env.local.", 503);
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(getToken && { accessToken: () => getToken() }),
  });
}

// Returns the data from a Supabase reply, or throws if it went wrong.
export function check({ data, error }) {
  if (error) {
    console.error(`Supabase error ${error.code}: ${error.message}`);
    throw new SiteError("Something went wrong on our side. Please try again.", 502);
  }
  return data;
}
