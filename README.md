## Diverse Destinations

Welcome to Diverse Destinations a project dedicated to exploring the world’s most diverse and inclusive travel destinations. This platform is specifically designed with neurodivergent individuals and people with disabilities in mind, providing valuable insights into travel locations that prioritize accessibility, comfort, and unique experiences tailored to diverse needs. Whether you're planning your next trip or simply exploring new destinations, this project is here to guide you.

## Destinations Overview

Each destination is carefully selected based on its accessibility and the inclusive facilities it offers to neurodivergent individuals and people with disabilities. From wheelchair ramps and sensory-friendly spaces to easy-to-navigate public transport and quiet zones, this platform offers tailored insights to help make your travel experience as comfortable and enjoyable as possible.

## Running it locally

1. Install the packages: `npm install`
2. Copy `.env.example` to `.env.local`.
3. Create a free project at [Geoapify](https://myprojects.geoapify.com) and paste its key in as `GEOAPIFY_API_KEY`.
4. Add your Clerk keys, and set up Supabase as described under "Setting up Supabase" below.
5. Start the site: `npm run dev`

The Locations page needs a server to keep the API key private, so the site has to be hosted somewhere that runs Next.js (such as Vercel), not on GitHub Pages.

## Where the place data comes from

Places come from the [Geoapify Places API](https://apidocs.geoapify.com/docs/places/), which uses OpenStreetMap data. The free plan allows 3,000 credits a day. A page of 20 results costs 1 credit, looking up the town costs 1, and opening a place's access details costs 1. Responses are cached for a day.

Anyone can search without an account. To protect the free allowance, each visitor is limited to 60 searches or detail lookups an hour (see `src/lib/rateLimit.js`). Leaving a review and saving favourites need an account.

The free plan requires the "Powered by Geoapify" link and the OpenStreetMap credit under the results, so please keep them.

## Reviews

Anyone can read reviews. Signed-in people can leave one review per place, and change or delete it later. Reviews are stored in Supabase, and row level security means people can only change their own.

The search results show star ratings for each place, worked out from its reviews: physical access (step-free access and accessible toilet) and sensory comfort (quiet space, noise, lighting and crowds). The best answer scores 5, the middle one 3 and the worst 1, and each rating is the average. "Not sure" is skipped. The overall rating is the average of the two, and only shows once both have been rated. The scoring is in the newest version of the `get_place_stars` function in `supabase/migrations`.

## Admin page

Admins see an **Admin** link next to "My account", with how many things need looking at. The page is at `/admin`, and shows reported reviews and photos, new photos to check, and anything that's been hidden. Everyone else gets "Page not found". The site doesn't send emails about new reports or photos, so look regularly.

To make someone an admin, copy their user ID from the [Clerk Dashboard](https://dashboard.clerk.com) and run this in the Supabase SQL Editor. Clerk's development and live versions have different IDs for the same person.

```sql
insert into private.admins (user_id) values ('user_...');
```

To close someone's account, find their `user_id` in the `reviews`, `profiles` or `place_photos` table and delete them as described under "Accounts".

## Accounts

Signed-in people have an account page at `/account`. They can change their picture and username there, and see their favourites and reviews. Favourites are private.

Reviews are anonymous unless the person makes their profile public. Then their username and picture show on all their reviews, and `/users/<username>` lists every place they've reviewed. Turning it off makes their reviews anonymous again. The site reads reviews from the `public_reviews` view, which only includes the names of people with public profiles.

Clerk stores pictures and sign-in details. Usernames and favourites are in the `profiles` and `favourites` tables in Supabase.

People can delete their account from the same page. That removes their profile, reviews, photos and favourites from Supabase, then their Clerk account. To make it the only way, turn off "Allow users to delete their accounts" in the [Clerk Dashboard](https://dashboard.clerk.com/~/user-authentication/user-and-authentication?user_auth_tab=user-profile). If you delete someone from the Clerk Dashboard yourself, delete their rows from the `profiles`, `reviews` and `favourites` tables too, and delete their files from the `place-photos` bucket and rows from `place_photos`.

Hiding a profile on the admin page keeps its reviews on the site, but makes them anonymous.

## Photos of places

Well-known places show a photo from Wikimedia Commons, with the photographer's name and licence. It's found through the link OpenStreetMap has to Wikidata, so no key is needed.

Signed-in people can send in a photo of a place that doesn't have one. Nobody else can see it until an admin puts it on the site.

If you delete an approved photo, it can take up to two hours to disappear for everyone.

To stay inside Supabase's free plan, photos are shrunk to 800 pixels and 300 KB at most, each person can have 5 waiting to be checked, and the site stops taking new ones at 2,000. The limits are in `supabase/migrations`. You can see how much you're using in Supabase under your organization's **Usage** page.

Visitors' photos are shown instead of Wikimedia ones.

## Privacy and terms

`/privacy` and `/terms` are drafts. New people have to tick a box agreeing to them, which is set in the Clerk Dashboard under **Legal**. Before going live:

- Add a contact email in `src/lib/siteDetails.js`, have both pages checked, then set `IS_DRAFT` to false there.
- Put the site's real address in Clerk's **Legal** settings, instead of `http://localhost:3000`.
- Use the ICO's [fee checker](https://ico.org.uk/fee-checker) to see whether you need to pay the data protection fee.
- Use [Ofcom's guide for small services](https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/helping-small-services-navigate-the-online-safety-act) to check whether the Online Safety Act applies, and do a risk assessment if it does.
- Read the [short guide to publishing reviews](https://www.gov.uk/government/publications/fake-reviews-cma208/short-guide-for-businesses-publishing-consumer-reviews-and-complying-with-consumer-protection-law), which covers fake reviews.

If you add a new service or start collecting something new, update the privacy page too.

## Setting up Supabase

1. In the Supabase SQL Editor, run the files in `supabase/migrations`, oldest first.
2. Go through Clerk's [Connect with Supabase](https://dashboard.clerk.com/setup/supabase) page and copy the Clerk domain it gives you.
3. In Supabase, under [Authentication > Third-party auth](https://supabase.com/dashboard/project/_/auth/third-party), add Clerk and paste in that domain.
4. Add the project URL and publishable key to `.env.local` as `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.

## 🛠️ Note: 
This project is in the early stages of development, so many features are still being built out and may not function fully yet. We appreciate your patience and support as we continue to grow and improve the platform.