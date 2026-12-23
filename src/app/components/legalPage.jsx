import { IS_DRAFT, LAST_UPDATED } from "@/lib/siteDetails";

// The privacy and terms pages: a list of { title, content } under a heading.
export default function LegalPage({ title, intro, sections }) {
  return (
    <main className="bg-gradient-to-r from-purple-700 via-pink-700 to-red-700 min-h-screen py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white text-gray-900 p-6 rounded-lg shadow-lg">
        <h1 className="text-4xl font-bold">{title}</h1>
        <p className="mt-2 text-sm text-gray-700">Last updated {LAST_UPDATED}</p>
        {IS_DRAFT && (
          <p className="mt-4 rounded-lg border-2 border-yellow-700 bg-yellow-50 p-3 font-semibold">
            This is a draft. The site isn&apos;t live yet, and this page still needs to be checked.
          </p>
        )}
        <p className="mt-4 text-lg">{intro}</p>
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="mt-8 text-2xl font-bold">{section.title}</h2>
            <div className="mt-2 space-y-3 [&_a]:font-semibold [&_a]:text-blue-700 [&_a]:underline [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
              {section.content}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
