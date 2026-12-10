import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "QA Assessment | Introduction",
};

const DESIGN_FILE_URL =
  "https://www.figma.com/file/EMnO9L8J6cVDCNAAQmMYLg/Search-(Copy-for-test)?node-id=0%3A1";

const externalLinkClass =
  "font-medium text-blue-600 underline decoration-blue-300 underline-offset-4 transition-colors hover:text-blue-700 hover:decoration-blue-500";

const process = [
  { label: "Finish Part 1", hint: "20 minutes" },
  { label: "Inform the interviewer", hint: "Ask any questions" },
  { label: "Finish Part 2", hint: "15 minutes" },
  { label: "Present the results", hint: "Walk through findings" },
];

function ClockIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z" />
      <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 py-10 lg:px-10">
      {/* Hero */}
      <section className="grid items-center gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="animate-fade-up motion-reduce:animate-none">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-600">
            QA interview assessment
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Search page for testing
          </h1>
          <p className="mt-5 max-w-prose text-lg leading-8 text-zinc-600">
            You&rsquo;re joining a team that is developing a search page for all
            platforms. As the team&rsquo;s only QA person, it is your job to
            make sure that the page and every update to it fulfill the standards
            for quality before rolling out to production.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-1.5 text-sm font-medium text-zinc-700">
              <ClockIcon />
              35 minutes total
            </span>
            <Link
              href="/search"
              className="inline-flex items-center gap-2 rounded-full bg-black px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
            >
              Open the search page
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-blue-100 via-zinc-100 to-transparent blur-2xl"
          />
          <Image
            src="/images/search.png"
            alt="Search page design preview"
            width={480}
            height={360}
            className="relative w-full rotate-[1.5deg] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.18)] transition-transform duration-500 hover:rotate-0"
          />
        </div>
      </section>

      {/* Requirements */}
      <section className="mt-16 animate-fade-up motion-reduce:animate-none">
        <h2 className="text-xl font-bold tracking-tight">Requirements</h2>
        <p className="mt-2 text-zinc-600">
          The product manager and the designer provide you with the following
          requirements:
        </p>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2">
          <li className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <span className="text-xs font-bold tracking-widest text-blue-600">
              REQ-01
            </span>
            <p className="mt-3 leading-7 text-zinc-700">
              User should be able to search by article title or summary, and
              the search page will be widely used by users in different
              platforms.
            </p>
          </li>
          <li className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <span className="text-xs font-bold tracking-widest text-blue-600">
              REQ-02
            </span>
            <p className="mt-3 leading-7 text-zinc-700">
              Design should be following the{" "}
              <a
                href={DESIGN_FILE_URL}
                target="_blank"
                rel="noreferrer"
                className={externalLinkClass}
              >
                design file
              </a>{" "}
              provided by designer.
            </p>
          </li>
        </ol>
        <p className="mt-6 text-sm text-zinc-500">
          You will have 35 minutes to finish Part 1 and Part 2. Please read the
          details below and feel free to ask if any questions.
        </p>
      </section>

      {/* Process */}
      <section className="mt-14">
        <h2 className="text-xl font-bold tracking-tight">Process</h2>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((step, index) => (
            <li
              key={step.label}
              className="rounded-2xl border border-zinc-200 bg-zinc-50/60 p-5"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-sm font-bold text-white">
                {index + 1}
              </span>
              <p className="mt-3 font-semibold">{step.label}</p>
              <p className="mt-1 text-sm text-zinc-500">{step.hint}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Part 1 / Part 2 */}
      <section className="mt-14 grid gap-6 lg:grid-cols-2">
        <article className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-7 shadow-sm transition-shadow hover:shadow-lg">
          <header className="flex items-center justify-between">
            <span className="rounded-full bg-black px-3.5 py-1.5 text-xs font-bold tracking-wide text-white">
              PART 1
            </span>
            <span className="text-sm font-medium text-zinc-500">20 min</span>
          </header>
          <p className="mt-5 leading-7 text-zinc-700">
            Based on the requirements above, the development team just released
            the 1st version of the{" "}
            <Link href="/search" className={externalLinkClass}>
              search page
            </Link>{" "}
            for testing.
          </p>
          <h3 className="mt-6 text-sm font-bold uppercase tracking-wide text-zinc-500">
            Action items
          </h3>
          <ol className="mt-3 space-y-3">
            {[
              <>
                Try to explore the{" "}
                <a
                  href={DESIGN_FILE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={externalLinkClass}
                >
                  design file
                </a>{" "}
                and draft high level testing scopes or scenarios.
              </>,
              <>
                Please try to explore the{" "}
                <Link href="/search" className={externalLinkClass}>
                  search page
                </Link>{" "}
                and note down the issues you found.
              </>,
            ].map((item, index) => (
              <li key={index} className="flex gap-3 leading-7 text-zinc-700">
                <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                  {index + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </article>

        <article className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-7 shadow-sm transition-shadow hover:shadow-lg">
          <header className="flex items-center justify-between">
            <span className="rounded-full bg-black px-3.5 py-1.5 text-xs font-bold tracking-wide text-white">
              PART 2
            </span>
            <span className="text-sm font-medium text-zinc-500">15 min</span>
          </header>
          <p className="mt-5 leading-7 text-zinc-700">
            The team just released some updates to the{" "}
            <Link href="/search" className={externalLinkClass}>
              search page
            </Link>
            . After the deployment, the Product Manager is approaching you for
            an issue a user reported.
          </p>
          <h3 className="mt-6 text-sm font-bold uppercase tracking-wide text-zinc-500">
            Action items
          </h3>
          <ol className="mt-3 space-y-3">
            {[
              "Chat with the Product Manager and get information for the issue.",
              "Troubleshoot and log bug reports for the issue in the format of your choice.",
            ].map((item, index) => (
              <li key={index} className="flex gap-3 leading-7 text-zinc-700">
                <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                  {index + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </article>
      </section>

      <footer className="mt-16 border-t border-zinc-100 pt-6 text-sm text-zinc-400">
        If anything is unclear, ask the interviewer — clarifying questions are
        part of the exercise.
      </footer>
    </main>
  );
}
