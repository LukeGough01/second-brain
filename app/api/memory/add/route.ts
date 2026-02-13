import { NextRequest, NextResponse } from "next/server";
import { addMemory } from "@/lib/memory";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content, category } = body;

    if (!content) {
      return NextResponse.json({ error: "content is required" }, { status: 400 });
    }

    const validCategory = category === "long-term" ? "long-term" : "daily";
    const result = addMemory(content, validCategory);

    return NextResponse.json({ success: true, ...result });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: "Failed to add memory: " + message }, { status: 500 });
  }
}
