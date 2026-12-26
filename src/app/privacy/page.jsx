import { CONTACT_EMAIL, MINIMUM_AGE, RUN_BY } from "@/lib/siteDetails";
import LegalPage from "../components/legalPage";

export const metadata = { title: "Privacy" };

const SECTIONS = [
  {
    title: "Who we are",
    content: (
      <p>
        Diverse Destinations is run by {RUN_BY}, who is responsible for your information. You can contact us at{" "}
        {CONTACT_EMAIL}.
      </p>
    ),
  },
  {
    title: "If you only look around",
    content: (
      <>
        <p>You don&apos;t need an account to search or read reviews, and we don&apos;t use adverts or tracking.</p>
        <ul>
          <li>
            We look at your internet (IP) address to stop anyone overloading the site. It&apos;s only kept in memory,
            for about an hour.
          </li>
          <li>
            The town or postcode you search for is sent to Geoapify, which finds the places. We don&apos;t tell them
            who you are. We keep the results for a day so that the next search is quicker.
          </li>
          <li>
            Some photos of places come straight from Wikimedia, the charity behind Wikipedia. Like any website your
            browser loads something from, they can see your IP address.
          </li>
          <li>Search terms also appear in the page&apos;s address, so they&apos;ll be in your browser history.</li>
        </ul>
      </>
    ),
  },
  {
    title: "If you have an account",
    content: (
      <>
        <p>We keep:</p>
        <ul>
          <li>your email address, and your password in scrambled form if you set one</li>
          <li>your name, email address and picture from Google, if you sign in with Google</li>
          <li>when you agreed to our terms</li>
          <li>when you sign in, and details of the device and connection you used, to keep your account safe</li>
          <li>your username, your picture, and whether your profile is public</li>
          <li>your reviews, your list of favourites, and any photos of places you send us</li>
        </ul>
      </>
    ),
  },
  {
    title: "What other people can see",
    content: (
      <>
        <p>
          Reviews are public. They show as &quot;Anonymous&quot; unless you make your profile public. If you do, all
          your reviews show your username and picture, and anyone can open your profile to see every place
          you&apos;ve reviewed. You can turn this off again in your account.
        </p>
        <p>
          Anonymous means other visitors can&apos;t see who wrote a review. We can still tell which account it belongs
          to, so that you can change or delete it.
        </p>
        <p>
          If something is reported, the people who run the site look at the review or photo, and at the username and
          picture shown with it.
        </p>
        <p>Your email address, real name and favourites are never shown to other visitors.</p>
      </>
    ),
  },
  {
    title: "Photos of places",
    content: (
      <p>
        We check photos before they go on the site, and we don&apos;t show who sent them. We remove hidden details,
        such as where and when a photo was taken. You can remove your photos in your account.
      </p>
    ),
  },
  {
    title: "Health and disability",
    content: (
      <p>
        We never ask about your health or whether you&apos;re disabled. Please don&apos;t put it in a review, because
        anyone can read reviews. If you choose to mention it, you&apos;re making it public yourself, and you can edit
        or delete the review at any time.
      </p>
    ),
  },
  {
    title: "Reporting a review or photo",
    content: (
      <p>
        We keep the reason and anything you write, but not who sent it. A report is deleted when we&apos;ve dealt with
        it, or when the review or photo is deleted.
      </p>
    ),
  },
  {
    title: "Why we're allowed to use this",
    content: (
      <ul>
        <li>
          <strong>To provide what you signed up for</strong> (contract): your account, profile, reviews, photos and favourites.
        </li>
        <li>
          <strong>To keep the site safe and working</strong> (legitimate interests): limiting overuse, sign-in
          security, and looking into reports.
        </li>
      </ul>
    ),
  },
  {
    title: "Who helps us run the site",
    content: (
      <>
        <p>These companies handle information for us. We don&apos;t sell your information to anyone.</p>
        <ul>
          <li>
            <strong>Clerk</strong> looks after accounts, sign-in and pictures. It&apos;s based in the United States and
            has signed up to the UK&apos;s arrangement for sending information there safely, called the UK Extension to
            the Data Privacy Framework.
          </li>
          <li>
            <strong>Supabase</strong> stores profiles, reviews, photos, favourites and reports, in Ireland.
          </li>
          <li>
            <strong>Geoapify</strong> finds places. It only gets the search, not who made it.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "How long we keep it",
    content: (
      <p>
        Until you delete it. You can delete your account at the bottom of the My account page. That deletes your
        profile, reviews, photos, favourites and sign-in details straight away. Copies may stay in our suppliers&apos; backups
        for a short time.
      </p>
    ),
  },
  {
    title: "Cookies",
    content: (
      <p>
        We only use the cookies needed to sign you in and keep you signed in. Because the site can&apos;t do that
        without them, we don&apos;t ask for permission.
      </p>
    ),
  },
  {
    title: "Your rights",
    content: (
      <>
        <p>
          You can ask us for a copy of your information, or ask us to correct it, delete it, limit how we use it, or
          move it somewhere else. You can also object to how we use it. It&apos;s free, and we&apos;ll reply within one
          month. Email {CONTACT_EMAIL}.
        </p>
      </>
    ),
  },
  {
    title: "If you're unhappy",
    content: (
      <p>
        Please email {CONTACT_EMAIL}. We&apos;ll confirm we&apos;ve got your complaint within 30 days, look into it as
        soon as we can, and tell you what we found. You can also complain to the{" "}
        <a href="https://ico.org.uk/make-a-complaint/">Information Commissioner&apos;s Office</a>.
      </p>
    ),
  },
  {
    title: "Young people",
    content: <p>You need to be {MINIMUM_AGE} or over to have an account.</p>,
  },
  {
    title: "Changes",
    content: <p>If we change how we use your information, we&apos;ll update this page and tell you about big changes.</p>,
  },
];

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy"
      intro="This page explains what we know about you, what we do with it, and how to get it deleted."
      sections={SECTIONS}
    />
  );
}
