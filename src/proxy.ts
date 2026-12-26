import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

// Everything is public except the routes listed here, which need an account.
// API routes are not listed because they check for themselves, so that they can
// send back a clear error message instead of a redirect.
const needsAccount = createRouteMatcher(['/account(.*)', '/admin(.*)', '/reviewbiz(.*)'])

export default clerkMiddleware(async (auth, req) => {
  if (needsAccount(req)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}