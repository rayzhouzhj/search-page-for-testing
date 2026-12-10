import { NextRequest, NextResponse } from "next/server";
import { isAdminTokenValid } from "@/lib/auth";
import {
  BUG_IDS,
  BUG_METADATA,
  getBugFlagOverrides,
  getBugFlags,
  setBugFlagOverrides,
  type BugId,
} from "@/lib/bug-flags";

export const dynamic = "force-dynamic";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

/** GET /api/admin/flags — current effective bug flags. */
export async function GET(request: NextRequest) {
  const token =
    request.headers.get("x-admin-token") ??
    request.nextUrl.searchParams.get("key");
  if (!isAdminTokenValid(token)) return unauthorized();

  return NextResponse.json({
    effective: getBugFlags(),
    overrides: getBugFlagOverrides(),
    available: BUG_IDS.map((id) => ({ id, ...BUG_METADATA[id] })),
  });
}

/**
 * POST /api/admin/flags — apply runtime overrides without a redeploy.
 * Body: { "set": { "<bug-id>": true|false, ... } } or { "reset": true }.
 *
 * Note: overrides live in module memory. They persist reliably on a
 * long-lived process (npm run dev / npm start / self-hosted), not on
 * serverless. On Vercel, configure BUG_FLAGS per deployment instead.
 */
export async function POST(request: NextRequest) {
  const token = request.headers.get("x-admin-token");
  if (!isAdminTokenValid(token)) return unauthorized();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const parsed = body as { set?: Record<string, unknown>; reset?: boolean };

  if (parsed.reset === true) {
    setBugFlagOverrides({});
    return NextResponse.json({ effective: getBugFlags(), overrides: {} });
  }

  if (typeof parsed.set !== "object" || parsed.set === null) {
    return NextResponse.json(
      { error: "Expected body { \"set\": { \"<bug-id>\": boolean } } or { \"reset\": true }." },
      { status: 400 },
    );
  }

  const overrides: Partial<Record<BugId, boolean>> = { ...getBugFlagOverrides() };
  for (const [id, value] of Object.entries(parsed.set)) {
    if (!(BUG_IDS as readonly string[]).includes(id) || typeof value !== "boolean") {
      return NextResponse.json(
        { error: `Invalid flag entry: "${id}": ${JSON.stringify(value)}` },
        { status: 400 },
      );
    }
    overrides[id as BugId] = value;
  }

  setBugFlagOverrides(overrides);
  return NextResponse.json({ effective: getBugFlags(), overrides });
}
