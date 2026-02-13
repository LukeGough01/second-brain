import { NextRequest, NextResponse } from "next/server";
import { readMemoryFile } from "@/lib/memory";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string[] }> }
) {
  try {
    const { filename: parts } = await params;
    const filename = parts.join("/");

    const data = readMemoryFile(filename);
    if (!data) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    return NextResponse.json({ filename, ...data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: "Failed to read file: " + message }, { status: 500 });
  }
}
