
import Link from "next/link"
import {SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'

export default function Header() {
    return(
    <>
<div   style={{
    padding: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
    backgroundColor: '#1E77D7', 
  }}>       
     <SignedOut>
              <SignInButton />
              <SignUpButton />
            </SignedOut>
            <SignedIn>
              <div className="flex items-center gap-3">
                <UserButton userProfileMode="navigation" userProfileUrl="/account" />
                <Link href="/account" className="rounded-lg bg-white px-3 py-1 font-semibold text-blue-800 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-white">My account</Link>
              </div>
            </SignedIn>
</div>
</> 
    )
};
