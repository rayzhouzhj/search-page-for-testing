import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "QA Assessment | Introduction",
};

const DESIGN_FILE_URL =
  "https://www.figma.com/file/EMnO9L8J6cVDCNAAQmMYLg/Search-(Copy-for-test)?node-id=0%3A1";

const breadcrumb = [
  "Finish Part 1 (20 minutes)",
  "Inform the interviewer",
  "Finish Part 2 (15 minutes)",
  "Present the results",
];

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 py-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div>
          <h1 className="text-2xl font-bold">Introduction</h1>
          <p className="mt-4 leading-6">
            You&rsquo;re joining a team that is developing a search page for all
            platforms. As the team&rsquo;s only QA person, it is your job to make
            sure that the page and every update to it fulfill the standards for
            quality before rolling out to production.
          </p>
          <p className="mt-4 leading-6">
            The product manager and the designer provide you with the following
            requirements:
          </p>
          <ol className="mt-4 list-decimal space-y-2 pl-6 marker:font-medium">
            <li className="leading-6">
              User should be able to search by article title or summary, and the
              search page will be widely used by users in different platforms.
            </li>
            <li className="leading-6">
              Design should be following the{" "}
              <a
                href={DESIGN_FILE_URL}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 underline"
              >
                design file
              </a>{" "}
              provided by designer.
            </li>
          </ol>
          <p className="mt-6 leading-6">
            You will have 35 minutes to finish Part 1 and Part 2. Please read the
            details below and feel free to ask if any questions.
          </p>

          <h2 className="mt-6 text-sm font-bold uppercase tracking-wide text-neutral-500">
            Process
          </h2>
          <ol className="mt-2 flex flex-wrap items-center gap-2">
            {breadcrumb.map((step, index) => (
              <li key={step} className="flex items-center gap-2">
                <span className="rounded-full border border-neutral-300 px-3 py-1 text-sm">
                  {step}
                </span>
                {index < breadcrumb.length - 1 && (
                  <span aria-hidden="true" className="text-neutral-400">
                    &gt;
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>

        <div>
          <Image
            src="/images/search.png"
            alt="Search page design preview"
            width={480}
            height={360}
            className="w-full rounded-lg shadow-[0_4px_8px_rgba(0,0,0,0.2),0_6px_20px_rgba(0,0,0,0.19)]"
          />
        </div>
      </div>

      <hr className="my-10 border-neutral-200" />

      <div className="grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-bold">Part 1</h2>
          <p className="mt-3 leading-6">
            Based on the requirements above, the development team just released
            the 1st version of the{" "}
            <a href="/search" className="text-blue-600 underline">
              search page
            </a>{" "}
            for testing.
          </p>
          <h3 className="mt-5 font-bold">Action items:</h3>
          <ol className="mt-2 list-decimal space-y-2 pl-6 marker:font-medium">
            <li className="leading-6">
              Try to explore the{" "}
              <a
                href={DESIGN_FILE_URL}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 underline"
              >
                design file
              </a>{" "}
              and draft high level testing scopes or scenarios.
            </li>
            <li className="leading-6">
              Please try to explore the{" "}
              <a href="/search" className="text-blue-600 underline">
                search page
              </a>{" "}
              and note down the issues you found.
            </li>
          </ol>
        </section>

        <section>
          <h2 className="text-xl font-bold">Part 2</h2>
          <p className="mt-3 leading-6">
            The team just released some updates to the{" "}
            <a href="/search" className="text-blue-600 underline">
              search page
            </a>
            . After the deployment, the Product Manager is approaching you for
            an issue a user reported.
          </p>
          <h3 className="mt-5 font-bold">Action items:</h3>
          <ol className="mt-2 list-decimal space-y-2 pl-6 marker:font-medium">
            <li className="leading-6">
              Chat with the Product Manager and get information for the issue.
            </li>
            <li className="leading-6">
              Troubleshoot and log bug reports for the issue in the format of
              your choice.
            </li>
          </ol>
        </section>
      </div>
    </main>
  );
}
