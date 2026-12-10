/**
 * Planted-bug feature flags.
 *
 * Every intentional bug in the assessment is driven by a flag so the
 * interviewer can control which bugs are active:
 *
 *   1. Environment defaults come from the BUG_FLAGS env var
 *      ("all" | "none" | comma-separated bug ids).
 *   2. Runtime overrides can be applied via POST /api/admin/flags
 *      (requires the x-admin-token header, see .env.example). Overrides
 *      live in module memory, so they are reliable on a long-lived
 *      process (npm run dev / npm start / self-hosted) but NOT on
 *      serverless (Vercel), where each instance has its own memory.
 *      On Vercel, set BUG_FLAGS per deployment instead.
 */

export const BUG_IDS = [
  /** Client: article list and search silently do nothing in Firefox. */
  "firefox-block",
  /** Client: digits in the search keywords are replaced with '*'. */
  "digit-mangling",
  /** Server: search matches the title only, ignoring the summary. */
  "title-only",
  /** Server+client: the API echoes the raw input and the client renders it raw (reflected XSS). */
  "xss",
  /** Client: pressing Enter in the search box does not submit. */
  "no-enter-submit",
  /** Client: layout has a min-width and breaks on small viewports. */
  "fixed-width",
  /** Server+client: the third infinite-scroll page fails and the page is stuck loading. */
  "infinite-scroll-hang",
  /** Client: thumbnails are stretched into a non-square box (no aspect-ratio fit). */
  "image-stretch",
  /** Client: article timestamps fail WCAG contrast (nearly invisible on white). */
  "date-contrast",
] as const;

export type BugId = (typeof BUG_IDS)[number];

export type BugFlags = Record<BugId, boolean>;

export const BUG_METADATA: Record<
  BugId,
  { label: string; layer: "client" | "server" | "both" }
> = {
  "firefox-block": { label: "Page broken on Firefox", layer: "client" },
  "digit-mangling": { label: "Digits replaced with asterisks", layer: "client" },
  "title-only": { label: "Summary excluded from search", layer: "server" },
  xss: {
    label: "API-reflected search input rendered raw",
    layer: "both",
  },
  "no-enter-submit": { label: "Enter key does not submit", layer: "client" },
  "fixed-width": { label: "Fixed-width layout", layer: "client" },
  "infinite-scroll-hang": {
    label: "Infinite scroll stuck loading",
    layer: "both",
  },
  "image-stretch": {
    label: "Thumbnails stretched out of proportion",
    layer: "client",
  },
  "date-contrast": {
    label: "Timestamps fail contrast",
    layer: "client",
  },
};

function parseEnvFlags(raw: string | undefined): BugFlags {
  const allOff = (): BugFlags =>
    Object.fromEntries(BUG_IDS.map((id) => [id, false])) as BugFlags;

  const value = (raw ?? "all").trim().toLowerCase();

  if (value === "none") return allOff();
  if (value === "" || value === "all") {
    return Object.fromEntries(BUG_IDS.map((id) => [id, true])) as BugFlags;
  }

  // Comma-separated list of bug ids.
  const flags = allOff();
  for (const part of value.split(",").map((p) => p.trim())) {
    if (!part) continue;
    if ((BUG_IDS as readonly string[]).includes(part)) {
      flags[part as BugId] = true;
    }
  }
  return flags;
}

/** Runtime overrides applied through the admin API. */
let runtimeOverrides: Partial<BugFlags> = {};

/**
 * Effective flags for the current request: env defaults merged with any
 * runtime overrides (override wins when set, for both true and false).
 */
export function getBugFlags(): BugFlags {
  const envFlags = parseEnvFlags(process.env.BUG_FLAGS);
  return Object.fromEntries(
    BUG_IDS.map((id) => [
      id,
      runtimeOverrides[id] ?? envFlags[id],
    ]),
  ) as BugFlags;
}

/** Replace runtime overrides wholesale (used by POST /api/admin/flags). */
export function setBugFlagOverrides(overrides: Partial<BugFlags>): void {
  runtimeOverrides = overrides;
}

/** Currently applied runtime overrides, if any. */
export function getBugFlagOverrides(): Partial<BugFlags> {
  return { ...runtimeOverrides };
}

/** True when the ADMIN_TOKEN env is configured. */
export function isAdminTokenConfigured(): boolean {
  return Boolean(process.env.ADMIN_TOKEN);
}
