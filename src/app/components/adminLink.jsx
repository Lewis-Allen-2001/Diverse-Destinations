"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { callApi } from "@/lib/callApi";

// Sent by the admin page when something has been dealt with.
export const ADMIN_CHANGED = "admin-changed";

// Only shows for admins, with how many things need looking at. Hiding it isn't
// what keeps other people out: the admin page and Supabase check for themselves.
export default function AdminLink({ className }) {
  const { userId } = useAuth();
  const pathname = usePathname();
  const [admin, setAdmin] = useState(null);
  const waiting = admin?.userId === userId ? admin.waiting : undefined;
  const notAdmin = waiting === null;

  useEffect(() => {
    if (!userId || notAdmin) return;
    let current = true;
    const load = () =>
      callApi("/api/admin")
        .then((data) => current && setAdmin({ userId, waiting: data.waiting }))
        .catch(() => {}); // The link matters less than the page it's on.
    load();
    window.addEventListener(ADMIN_CHANGED, load);
    return () => {
      current = false;
      window.removeEventListener(ADMIN_CHANGED, load);
    };
  }, [userId, notAdmin, pathname]);

  if (typeof waiting !== "number") return null;
  return (
    <Link href="/admin" className={className}>
      Admin{waiting > 0 && <> ({waiting})<span className="sr-only"> to look at</span></>}
    </Link>
  );
}
