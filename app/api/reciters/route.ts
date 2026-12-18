import { NextResponse } from "next/server";

import { dbConfigured } from "@/lib/db";
import { getSupportedReciters } from "@/lib/quran/queries";
import { getSyncFreshness } from "@/lib/quran-foundation/sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!dbConfigured()) {
    return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  }
  try {
    const [reciters, freshness] = await Promise.all([getSupportedReciters(), getSyncFreshness().catch(() => null)]);
    return NextResponse.json(
      {
        data: reciters,
        meta: { count: reciters.length, sync: freshness },
      },
      { headers: { "Cache-Control": "private, max-age=60, stale-while-revalidate=300" } },
    );
  } catch (e) {
    console.error("GET /api/reciters failed", e);
    return NextResponse.json({ error: "Failed to load reciters" }, { status: 500 });
  }
}
