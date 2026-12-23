import Link from "next/link";

const LINK = "rounded underline focus:outline-hidden focus:ring-2 focus:ring-white";

export default function Footer() {
  return (
    <footer className="bg-blue-800 p-4 text-white">
      <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
        <li><Link href="/privacy" className={LINK}>Privacy</Link></li>
        <li><Link href="/terms" className={LINK}>Terms of use</Link></li>
      </ul>
    </footer>
  );
}
