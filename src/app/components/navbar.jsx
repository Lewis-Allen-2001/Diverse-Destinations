"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGES = [
  { href: "/", label: "Home" },
  { href: "/reviewbiz", label: "Leave A Review" },
  { href: "/locations", label: "Locations" },
  { href: "/ourmission", label: "Our Mission" },
];

export default function NavBar() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="bg-blue-700 p-4 shadow-lg">
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2">
        {PAGES.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="rounded px-1 text-lg font-semibold text-white underline-offset-4 hover:underline aria-[current=page]:underline focus:outline-hidden focus:ring-2 focus:ring-white"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
