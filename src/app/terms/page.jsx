import Link from "next/link";
import { CONTACT_EMAIL, MINIMUM_AGE, RUN_BY } from "@/lib/siteDetails";
import LegalPage from "../components/legalPage";

export const metadata = { title: "Terms of use" };

const SECTIONS = [
  {
    title: "Who we are",
    content: <p>Diverse Destinations is run by {RUN_BY}. You can contact us at {CONTACT_EMAIL}.</p>,
  },
  {
    title: "Check before you travel",
    content: (
      <>
        <p>
          <strong>Always check access directly with the place before you go.</strong> Things change, and what works for
          one person may not work for another.
        </p>
        <p>
          Details about places come from OpenStreetMap, which is written by volunteers. Star ratings and reviews come
          from visitors. Photos come from visitors and Wikimedia Commons, and may be out of date. We don&apos;t inspect places, and we can&apos;t promise that anything here is right or up to
          date.
        </p>
      </>
    ),
  },
  {
    title: "Your account",
    content: (
      <ul>
        <li>You need to be {MINIMUM_AGE} or over.</li>
        <li>Keep your sign-in details to yourself.</li>
        <li>Don&apos;t pretend to be someone else.</li>
        <li>You can delete your account whenever you like.</li>
      </ul>
    ),
  },
  {
    title: "Reviews, usernames and pictures",
    content: (
      <>
        <p>Please only review places you&apos;ve been to, and be honest. Don&apos;t post anything that:</p>
        <ul>
          <li>gives away someone&apos;s private information, including their health</li>
          <li>is abusive, hateful, threatening or illegal</li>
          <li>is an advert</li>
          <li>belongs to someone else, such as a photo you don&apos;t have permission to use</li>
        </ul>
        <p>
          What you write and the photos you send stay yours. By posting them, you let us show them on this site for as long as they&apos;re here.
          If you delete them, we stop.
        </p>
      </>
    ),
  },
  {
    title: "Fake and paid-for reviews",
    content: (
      <>
        <p>We don&apos;t allow fake reviews. That means you can&apos;t review a place if:</p>
        <ul>
          <li>you haven&apos;t been there</li>
          <li>you own it, work for it or compete with it, or you&apos;re writing for someone who does</li>
          <li>you were given money, a discount, a free visit or anything else for writing the review</li>
        </ul>
        <p>
          You need an account to write a review, and each person can only leave one for each place. Anyone can report a
          review they think is fake. We look at every report, hide reviews we believe are fake, and may close the
          accounts behind them. Places can&apos;t pay to have reviews added, changed or removed. Star ratings only
          count reviews that are on the site.
        </p>
      </>
    ),
  },
  {
    title: "Reporting a problem",
    content: (
      <>
        <p>
          Choose &quot;Report&quot; under a review or a visitor&apos;s photo, or email {CONTACT_EMAIL}. You don&apos;t need
          an account. We&apos;ll look at it as soon as we can, and quickly take down anything we think is illegal.
        </p>
        <p>
          We may hide a review or profile, delete a photo, or close an account, if it breaks these rules. Hidden
          reviews are marked in your account. If we do any of this to you and you think we got it wrong, email us and
          we&apos;ll look again.
        </p>
      </>
    ),
  },
  {
    title: "What we're responsible for",
    content: (
      <>
        <p>
          The site is free, and we can&apos;t promise it will always be available. As far as the law allows,
          we&apos;re not responsible for losses that come from relying on information here, or from a visit to a place
          you found here.
        </p>
        <p>
          Nothing on this page limits our responsibility where the law doesn&apos;t let us, such as for death or injury
          caused by our negligence, or for fraud. It doesn&apos;t affect your rights as a consumer.
        </p>
      </>
    ),
  },
  {
    title: "Privacy",
    content: <p>Our <Link href="/privacy">privacy page</Link> explains how we use your information.</p>,
  },
  {
    title: "Changes and the law",
    content: (
      <p>
        We may update these terms, and will tell you about big changes. The law of England and Wales applies. If you
        live in Scotland or Northern Ireland, you can also use the courts there.
      </p>
    ),
  },
];

export default function Terms() {
  return (
    <LegalPage
      title="Terms of use"
      intro="These are the rules for using Diverse Destinations. By using the site, you agree to them."
      sections={SECTIONS}
    />
  );
}
