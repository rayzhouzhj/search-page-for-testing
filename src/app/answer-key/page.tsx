import type { Metadata } from "next";
import {
  ACCEPTABLE_EXTRA_FINDINGS,
  ANSWER_KEY,
  PM_SCRIPT,
  RUBRIC,
} from "@/lib/answer-key";
import { isAdminTokenValid } from "@/lib/auth";
import {
  BUG_IDS,
  BUG_METADATA,
  getBugFlags,
  isAdminTokenConfigured,
} from "@/lib/bug-flags";

export const metadata: Metadata = {
  title: "Answer Key | Interviewer Only",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const severityStyles: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High: "bg-orange-100 text-orange-700 border-orange-200",
  Medium: "bg-yellow-100 text-yellow-700 border-yellow-200",
};

function LockedView({ invalid }: { invalid: boolean }) {
  return (
    <main className="mx-auto w-full max-w-xl px-6 py-24">
      <h1 className="text-2xl font-bold">Answer key — locked</h1>
      <p className="mt-3 leading-6 text-neutral-600">
        This page lists every planted bug and is for interviewers only. It is
        protected by the <code>ADMIN_TOKEN</code> environment variable.
      </p>
      {invalid && (
        <p className="mt-4 border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          Invalid key. Please try again.
        </p>
      )}
      <form action="/answer-key" method="get" className="mt-6 flex gap-2">
        <input
          name="key"
          type="password"
          placeholder="Admin token"
          aria-label="Admin token"
          autoComplete="off"
          className="w-full rounded border border-neutral-300 px-3 py-2 focus:border-black focus:outline-none"
        />
        <button
          type="submit"
          className="rounded bg-black px-4 py-2 font-medium text-white hover:bg-neutral-800"
        >
          Unlock
        </button>
      </form>
      <p className="mt-6 text-sm text-neutral-500">
        Setup: copy <code>.env.example</code> to <code>.env.local</code>, set{" "}
        <code>ADMIN_TOKEN</code> (e.g. <code>openssl rand -hex 32</code>), and
        restart the server.
      </p>
    </main>
  );
}

export default async function AnswerKeyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const key = typeof params.key === "string" ? params.key : undefined;

  if (!isAdminTokenConfigured() || !isAdminTokenValid(key)) {
    return <LockedView invalid={Boolean(key)} />;
  }

  const flags = getBugFlags();

  return (
    <main className="mx-auto w-full max-w-[900px] px-6 py-12">
      <h1 className="text-3xl font-bold">Answer key</h1>
      <p className="mt-2 text-neutral-600">
        Interviewer reference — every planted bug, the Part 2 roleplay script,
        and a grading rubric.
      </p>

      <section className="mt-8">
        <h2 className="text-lg font-bold">Currently active bugs</h2>
        <p className="mt-2 text-sm text-neutral-500">
          Controlled by <code>BUG_FLAGS</code> (env) and the admin API. Toggle
          at runtime: <code>POST /api/admin/flags</code> with header{" "}
          <code>x-admin-token</code> and body{" "}
          <code>{`{"set": {"<bug-id>": true|false}}`}</code> (or{" "}
          <code>{`{"reset": true}`}</code>). Runtime overrides persist on a
          long-lived process (dev/self-hosted); on serverless use env vars.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {BUG_IDS.map((id) => (
            <li
              key={id}
              className={`rounded-full border px-3 py-1 text-sm ${
                flags[id]
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-neutral-200 bg-neutral-50 text-neutral-400"
              }`}
            >
              {id} {flags[id] ? "· ON" : "· off"}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10 space-y-6">
        <h2 className="text-lg font-bold">Planted bugs</h2>
        {ANSWER_KEY.map((bug, index) => (
          <article
            key={bug.id}
            className="rounded-lg border border-neutral-200 p-5"
          >
            <header className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-neutral-400">#{index + 1}</span>
              <h3 className="font-bold">{bug.label}</h3>
              <span
                className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
                  severityStyles[bug.severity]
                }`}
              >
                {bug.severity}
              </span>
              <span className="rounded-full border border-neutral-200 px-2 py-0.5 text-xs text-neutral-500">
                {BUG_METADATA[bug.id].layer}
              </span>
              <code className="ml-auto rounded bg-neutral-100 px-2 py-0.5 text-xs">
                {bug.id}
              </code>
            </header>

            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="inline font-medium">Requirement violated: </dt>
                <dd className="inline text-neutral-600">{bug.requirement}</dd>
              </div>
              <div>
                <dt className="inline font-medium">Symptom: </dt>
                <dd className="inline text-neutral-600">{bug.symptom}</dd>
              </div>
            </dl>

            <div className="mt-3">
              <h4 className="text-sm font-medium">Repro</h4>
              <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm text-neutral-600">
                {bug.repro.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="mt-3 text-sm">
              <p>
                <span className="font-medium">Root cause: </span>
                {bug.rootCause}
              </p>
              <p className="mt-1">
                <span className="font-medium">Suggested fix: </span>
                {bug.fix}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold">Part 2 — PM roleplay script</h2>
        <blockquote className="mt-3 border-l-4 border-neutral-300 pl-4 italic text-neutral-700">
          {PM_SCRIPT.opener}
        </blockquote>
        <p className="mt-3 text-sm text-neutral-500">
          Reveal details only when asked:
        </p>
        <ul className="mt-2 space-y-2 text-sm">
          {PM_SCRIPT.facts.map((fact) => (
            <li key={fact.q}>
              <span className="font-medium">{fact.q}</span>{" "}
              <span className="text-neutral-600">{fact.a}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm">
          <span className="font-medium">Expected candidate path: </span>
          {PM_SCRIPT.expected}
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold">Acceptable additional findings</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-neutral-600">
          {ACCEPTABLE_EXTRA_FINDINGS.map((finding) => (
            <li key={finding}>{finding}</li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold">Grading rubric</h2>
        <dl className="mt-2 space-y-3 text-sm">
          {RUBRIC.map((item) => (
            <div key={item.area} className="rounded border border-neutral-200 p-3">
              <dt className="font-medium">{item.area}</dt>
              <dd className="mt-1 text-neutral-600">{item.lookFor}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-10 text-xs text-neutral-400">
        Note: like the legacy app, planted client-side bugs ship in the page
        source, so a candidate reading the code can find them. Treat
        source-reading as a legitimate discovery path — grade on observed
        behavior, repro quality, and root-cause articulation.
      </p>
    </main>
  );
}
