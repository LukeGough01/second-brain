import fs from "fs";
import path from "path";
import type { MemoryFile, MemoryGroups } from "./types";

const WORKSPACE = process.env.WORKSPACE_PATH || "/home/luke/.openclaw/workspace";
export const MEMORY_DIR = path.join(WORKSPACE, "memory");
export const BRAIN_DIR = path.join(WORKSPACE, "brain");
export const MEMORY_MD = path.join(WORKSPACE, "MEMORY.md");

export function getRelativeDate(dateStr: string): string {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const d = new Date(dateStr + "T00:00:00");
  const diffDays = Math.floor((today.getTime() - d.getTime()) / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 14) return "Last week";
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 60) return "Last month";
  return `${Math.floor(diffDays / 30)} months ago`;
}

export function groupMemoryFiles(files: MemoryFile[]): MemoryGroups {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const groups: MemoryGroups = { today: [], yesterday: [], thisWeek: [], thisMonth: [], older: {} };

  files.forEach((f) => {
    if (!f.date) return;
    const d = new Date(f.date + "T00:00:00");
    const diffDays = Math.floor((today.getTime() - d.getTime()) / 86400000);
    if (diffDays === 0) groups.today.push(f);
    else if (diffDays === 1) groups.yesterday.push(f);
    else if (diffDays < 7) groups.thisWeek.push(f);
    else if (diffDays < 30) groups.thisMonth.push(f);
    else {
      const monthKey = f.date.substring(0, 7);
      if (!groups.older[monthKey]) groups.older[monthKey] = [];
      groups.older[monthKey].push(f);
    }
  });
  return groups;
}

export function listMemoryFiles(): MemoryFile[] {
  const results: MemoryFile[] = [];

  // MEMORY.md (long-term)
  try {
    const stat = fs.statSync(MEMORY_MD);
    results.push({
      filename: "MEMORY.md",
      type: "long-term",
      date: null,
      size: stat.size,
      modified: stat.mtime.toISOString(),
      label: "Long-Term Memory",
    });
  } catch {}

  // Daily memory files
  try {
    const files = fs.readdirSync(MEMORY_DIR);
    files
      .filter((f) => /^\d{4}-\d{2}-\d{2}(-.+)?\.md$/.test(f))
      .sort()
      .reverse()
      .forEach((f) => {
        try {
          const stat = fs.statSync(path.join(MEMORY_DIR, f));
          const dateMatch = f.match(/^(\d{4}-\d{2}-\d{2})/);
          results.push({
            filename: f,
            type: "daily",
            date: dateMatch ? dateMatch[1] : null,
            size: stat.size,
            modified: stat.mtime.toISOString(),
            label: dateMatch ? dateMatch[1] : f,
            relative: dateMatch ? getRelativeDate(dateMatch[1]) : null,
          });
        } catch {}
      });
  } catch {}

  // Brain documents
  try {
    function scanBrain(dir: string, prefix: string) {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      entries.forEach((entry) => {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          scanBrain(fullPath, prefix + entry.name + "/");
        } else if (entry.name.endsWith(".md")) {
          try {
            const stat = fs.statSync(fullPath);
            results.push({
              filename: "brain/" + prefix + entry.name,
              type: "brain",
              date: null,
              size: stat.size,
              modified: stat.mtime.toISOString(),
              label: entry.name.replace(".md", "").replace(/-/g, " "),
              category: prefix.replace(/\/$/, "") || "root",
            });
          } catch {}
        }
      });
    }
    scanBrain(BRAIN_DIR, "");
  } catch {}

  return results;
}

export function readMemoryFile(filename: string): { content: string; size: number; modified: string } | null {
  let filePath: string;

  if (filename === "MEMORY.md") {
    filePath = MEMORY_MD;
  } else if (filename.startsWith("brain/")) {
    filePath = path.join(BRAIN_DIR, filename.replace("brain/", ""));
  } else {
    filePath = path.join(MEMORY_DIR, filename);
  }

  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(path.resolve(WORKSPACE))) {
    return null;
  }

  try {
    const content = fs.readFileSync(resolved, "utf-8");
    const stat = fs.statSync(resolved);
    return { content, size: stat.size, modified: stat.mtime.toISOString() };
  } catch {
    return null;
  }
}

export function searchMemory(query: string): { filename: string; type: string; line: number; text: string; context: string }[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  const results: { filename: string; type: string; line: number; text: string; context: string }[] = [];

  function searchFile(filePath: string, filename: string, type: string) {
    try {
      const content = fs.readFileSync(filePath, "utf-8");
      const lines = content.split("\n");
      lines.forEach((line, idx) => {
        if (line.toLowerCase().includes(q)) {
          const contextStart = Math.max(0, idx - 1);
          const contextEnd = Math.min(lines.length, idx + 2);
          results.push({
            filename,
            type,
            line: idx + 1,
            text: line.trim(),
            context: lines.slice(contextStart, contextEnd).join("\n"),
          });
        }
      });
    } catch {}
  }

  // Search MEMORY.md
  searchFile(MEMORY_MD, "MEMORY.md", "long-term");

  // Search daily files
  try {
    fs.readdirSync(MEMORY_DIR)
      .filter((f) => f.endsWith(".md"))
      .forEach((f) => {
        searchFile(path.join(MEMORY_DIR, f), f, "daily");
      });
  } catch {}

  // Search brain files
  function searchBrain(dir: string, prefix: string) {
    try {
      fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          searchBrain(fullPath, prefix + entry.name + "/");
        } else if (entry.name.endsWith(".md")) {
          searchFile(fullPath, "brain/" + prefix + entry.name, "brain");
        }
      });
    } catch {}
  }
  searchBrain(BRAIN_DIR, "");

  return results.slice(0, 100);
}

export function addMemory(content: string, category: "daily" | "long-term"): { saved: string; timestamp: string } {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const mins = String(now.getMinutes()).padStart(2, "0");

  if (category === "long-term") {
    const entry = `\n\n---\n\n## ${hours}:${mins} — Added Memory\n\n${content}\n`;
    if (!fs.existsSync(MEMORY_MD)) {
      fs.writeFileSync(MEMORY_MD, "# Long-Term Memory\n" + entry, "utf-8");
    } else {
      fs.appendFileSync(MEMORY_MD, entry, "utf-8");
    }
    return { saved: "MEMORY.md", timestamp: `${hours}:${mins}` };
  } else {
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const dailyFile = path.join(MEMORY_DIR, dateStr + ".md");
    const entry = `\n## ${hours}:${mins} — Memory\n\n${content}\n\n---\n`;

    if (!fs.existsSync(MEMORY_DIR)) {
      fs.mkdirSync(MEMORY_DIR, { recursive: true });
    }

    if (!fs.existsSync(dailyFile)) {
      fs.writeFileSync(dailyFile, `# ${dateStr} Daily Log\n${entry}`, "utf-8");
    } else {
      fs.appendFileSync(dailyFile, entry, "utf-8");
    }
    return { saved: dateStr + ".md", timestamp: `${hours}:${mins}` };
  }
}
