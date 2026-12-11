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
  Critical: "bg-red-50 text-red-700 border-red-200",
  High: "bg-orange-50 text-orange-700 border-orange-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
};

function codeChipClass(text: string): string {
  // Widen chips that hold longer curl examples.
  return `rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-700 ${
    text.length > 30 ? "block overflow-x-auto" : "inline-block"
  }`;
}

function LockedView({ invalid }: { invalid: boolean }) {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-xl flex-col items-center justify-center px-6">
      <div className="w-full animate-fade-up rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm motion-reduce:animate-none">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-600">
          Interviewer only
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          Answer key — locked
        </h1>
        <p className="mt-3 leading-6 text-zinc-600">
          This page lists every planted bug and is for interviewers only. It is
          protected by the <code className={codeChipClass("ADMIN_TOKEN")}>ADMIN_TOKEN</code>{" "}
          environment variable.
        </p>
        {invalid && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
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
            className="w-full rounded-lg border border-zinc-300 px-3 py-2.5 transition-colors placeholder:text-zinc-400 focus:border-black focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
          >
            Unlock
          </button>
        </form>
        <p className="mt-6 text-sm text-zinc-500">
          Setup: copy <code className={codeChipClass(".env.example")}>.env.example</code>{" "}
          to <code className={codeChipClass(".env.local")}>.env.local</code>, set{" "}
          <code className={codeChipClass("ADMIN_TOKEN")}>ADMIN_TOKEN</code> (e.g.{" "}
          <code className={codeChipClass("openssl rand -hex 32")}>
            openssl rand -hex 32
          </code>
          ), and restart the server.
        </p>
      </div>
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
      <header className="animate-fade-up motion-reduce:animate-none">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-600">
          Interviewer only
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Answer key</h1>
        <p className="mt-2 text-zinc-600">
          Every planted bug, the Part 2 roleplay script, and a grading rubric.
        </p>
      </header>

      <section className="mt-10">
        <h2 className="text-lg font-bold tracking-tight">Currently active bugs</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-500">
          Controlled by <code className={codeChipClass("BUG_FLAGS")}>BUG_FLAGS</code>{" "}
          (env) and the admin API. Toggle at runtime:{" "}
          <code className={codeChipClass("POST /api/admin/flags")}>
            POST /api/admin/flags
          </code>{" "}
          with header{" "}
          <code className={codeChipClass("x-admin-token")}>x-admin-token</code>{" "}
          and body{" "}
          <code className={codeChipClass(`{"set": {"<bug-id>": true|false}}`)}>
            {`{"set": {"<bug-id>": true|false}}`}
          </code>{" "}
          (or{" "}
          <code className={codeChipClass(`{"reset": true}`)}>{`{"reset": true}`}</code>
          ). Runtime overrides persist on a long-lived process
          (dev/self-hosted); on serverless use env vars.
        </p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {BUG_IDS.map((id) => (
            <li
              key={id}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                flags[id]
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-zinc-200 bg-zinc-50 text-zinc-400"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  flags[id] ? "animate-pulse bg-red-500" : "bg-zinc-300"
                }`}
              />
              {id}
              <span className="font-normal opacity-70">
                {flags[id] ? "ON" : "off"}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 space-y-5">
        <h2 className="text-lg font-bold tracking-tight">Planted bugs</h2>
        {ANSWER_KEY.map((bug, index) => (
          <article
            key={bug.id}
            className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <header className="flex flex-wrap items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white">
                {index + 1}
              </span>
              <h3 className="font-bold">{bug.label}</h3>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                  severityStyles[bug.severity]
                }`}
              >
                {bug.severity}
              </span>
              <span className="rounded-full border border-zinc-200 px-2.5 py-0.5 text-xs text-zinc-500">
                {BUG_METADATA[bug.id].layer}
              </span>
              <code
                className={`ml-auto ${codeChipClass(bug.id)}`}
              >
                {bug.id}
              </code>
            </header>

            <dl className="mt-4 space-y-2 text-sm leading-6">
              <div>
                <dt className="inline font-medium">Requirement violated: </dt>
                <dd className="inline text-zinc-600">{bug.requirement}</dd>
              </div>
              <div>
                <dt className="inline font-medium">Symptom: </dt>
                <dd className="inline text-zinc-600">{bug.symptom}</dd>
              </div>
            </dl>

            <div className="mt-4">
              <h4 className="text-sm font-bold uppercase tracking-wide text-zinc-500">
                Repro
              </h4>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-6 text-zinc-600">
                {bug.repro.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="mt-4 text-sm leading-6">
              <p>
                <span className="font-medium">Root cause: </span>
                <span className="text-zinc-600">{bug.rootCause}</span>
              </p>
              <p className="mt-1.5">
                <span className="font-medium">Suggested fix: </span>
                <span className="text-zinc-600">{bug.fix}</span>
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-bold tracking-tight">
          Part 2 — PM roleplay script
        </h2>
        <blockquote className="mt-4 rounded-2xl border-l-4 border-blue-600 bg-blue-50/50 p-5 italic leading-7 text-zinc-700">
          {PM_SCRIPT.opener}
        </blockquote>
        <p className="mt-5 text-sm font-medium text-zinc-500">
          Reveal details only when asked:
        </p>
        <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
          {PM_SCRIPT.facts.map((fact) => (
            <div
              key={fact.q}
              className="rounded-xl border border-zinc-200 bg-white p-4"
            >
              <dt className="font-medium">{fact.q}</dt>
              <dd className="mt-1 text-zinc-600">{fact.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 rounded-xl bg-zinc-50 p-4 text-sm leading-6">
          <span className="font-medium">Expected candidate path: </span>
          <span className="text-zinc-600">{PM_SCRIPT.expected}</span>
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-bold tracking-tight">
          Acceptable additional findings
        </h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-zinc-600">
          {ACCEPTABLE_EXTRA_FINDINGS.map((finding) => (
            <li key={finding}>{finding}</li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-bold tracking-tight">Grading rubric</h2>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          {RUBRIC.map((item) => (
            <div
              key={item.area}
              className="rounded-xl border border-zinc-200 bg-white p-4 transition-shadow hover:shadow-md"
            >
              <dt className="font-bold">{item.area}</dt>
              <dd className="mt-1.5 leading-6 text-zinc-600">{item.lookFor}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-12 border-t border-zinc-100 pt-6 text-xs leading-5 text-zinc-400">
        Note: like the legacy app, planted client-side bugs ship in the page
        source, so a candidate reading the code can find them. Treat
        source-reading as a legitimate discovery path — grade on observed
        behavior, repro quality, and root-cause articulation.
      </p>
    </main>
  );
}
