import { NextResponse } from "next/server";
import { listMemoryFiles, groupMemoryFiles } from "@/lib/memory";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const files = listMemoryFiles();
    const dailyFiles = files.filter((f) => f.type === "daily");
    const groups = groupMemoryFiles(dailyFiles);
    const brainCategories = [...new Set(files.filter((f) => f.type === "brain").map((f) => f.category || "root"))];

    return NextResponse.json({ total: files.length, files, groups, brainCategories });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: "Failed to list memory files: " + message }, { status: 500 });
  }
}
