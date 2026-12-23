import { Geist, Geist_Mono } from "next/font/google";
import {
  ClerkProvider,

} from '@clerk/nextjs'
import "./globals.css";

import  NavBar  from "./components/navbar";
import Header from "./components/header";
import Footer from "./components/footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  // Other pages set their own title, which goes in place of %s.
  title: { default: "Diverse Destinations", template: "%s | Diverse Destinations" },
  description: "Your trusted guide to neurodivergent and disability-friendly places.",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:block focus:bg-white focus:p-3 focus:font-semibold focus:text-blue-800 focus:underline"
        >
          Skip to main content
        </a>
        <Header />
        <NavBar />
        <div id="content" tabIndex={-1} className="focus:outline-hidden">{children}</div>
        <Footer />
      </body>
    </html>
    </ClerkProvider>
  );
}
