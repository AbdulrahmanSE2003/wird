import { NextRequest, NextResponse } from "next/server";

import { dbConfigured } from "@/lib/db";
import { qfCredentialsConfigured } from "@/lib/quran-foundation/config";
import { getSyncFreshness, runQuranSync } from "@/lib/quran-foundation/sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = req.headers.get("authorization");
  if (auth === `Bearer ${secret}`) return true;
  // Vercel Cron sends Authorization: Bearer <CRON_SECRET> when configured.
  // Also allow x-cron-secret for manual/internal calls.
  const header = req.headers.get("x-cron-secret");
  return header === secret;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!dbConfigured()) {
    return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  }
  if (!qfCredentialsConfigured()) {
    return NextResponse.json({ error: "QF_CLIENT_ID/QF_CLIENT_SECRET are not configured" }, { status: 503 });
  }

  const freshness = await getSyncFreshness().catch(() => null);
  const force = req.nextUrl.searchParams.get("force") === "1";
  if (!force && freshness && !freshness.isStale && freshness.status === "ok") {
    return NextResponse.json({ ok: true, skipped: true, reason: "Data is fresh", freshness });
  }

  const result = await runQuranSync({ mode: freshness?.lastSuccessAt ? "incremental" : "full" });
  const status = result.ok ? 200 : 500;
  return NextResponse.json({ ...result, freshness: await getSyncFreshness().catch(() => null) }, { status });
}
