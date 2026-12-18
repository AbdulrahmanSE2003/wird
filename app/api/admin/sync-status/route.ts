import { NextRequest, NextResponse } from "next/server";

import { dbConfigured } from "@/lib/db";
import { getSyncFreshness } from "@/lib/quran-foundation/sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = req.headers.get("authorization");
  return auth === `Bearer ${secret}` || req.headers.get("x-cron-secret") === secret;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!dbConfigured()) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  const freshness = await getSyncFreshness();
  return NextResponse.json({ data: freshness });
}
