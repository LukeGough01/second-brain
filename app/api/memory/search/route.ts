import { NextRequest, NextResponse } from "next/server";
import { searchMemory } from "@/lib/memory";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q") || "";
    if (!q.trim()) {
      return NextResponse.json({ error: "q parameter is required" }, { status: 400 });
    }

    const results = searchMemory(q);
    return NextResponse.json({ query: q, total: results.length, results });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: "Search failed: " + message }, { status: 500 });
  }
}
