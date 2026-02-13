"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import type { MemoryReadResponse, TOCItem } from "@/lib/types";

interface DocumentViewerProps {
  filename: string | null;
}

function extractTOC(content: string): TOCItem[] {
  const items: TOCItem[] = [];
  const lines = content.split("\n");
  for (const line of lines) {
    const match = line.match(/^(#{1,4})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      const text = match[2].replace(/[*_`]/g, "").trim();
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-");
      items.push({ level, text, id });
    }
  }
  return items;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

function getBadge(filename: string): { label: string; className: string } {
  if (filename === "MEMORY.md") return { label: "Long-Term", className: "bg-accent-gold/15 text-accent-gold" };
  if (filename.startsWith("brain/")) return { label: "Brain", className: "bg-accent-lavender/15 text-accent-lavender" };
  return { label: "Daily", className: "bg-accent/15 text-accent" };
}

function getTitle(filename: string): string {
  if (filename === "MEMORY.md") return "Long-Term Memory";
  if (filename.startsWith("brain/")) return filename.replace("brain/", "").replace(".md", "").replace(/-/g, " ");
  return filename.replace(".md", "");
}

function getIcon(filename: string): string {
  if (filename === "MEMORY.md") return "⭐";
  if (filename.startsWith("brain/")) return "🧬";
  return "📝";
}

export default function DocumentViewer({ filename }: DocumentViewerProps) {
  const [data, setData] = useState<MemoryReadResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTOC, setShowTOC] = useState(false);

  useEffect(() => {
    if (!filename) {
      setData(null);
      return;
    }
    setLoading(true);
    setError(null);

    fetch(`/api/memory/read/${encodeURIComponent(filename)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) {
          setError(d.error);
          setData(null);
        } else {
          setData(d);
        }
      })
      .catch(() => setError("Failed to load document"))
      .finally(() => setLoading(false));
  }, [filename]);

  const toc = useMemo(() => (data ? extractTOC(data.content) : []), [data]);

  if (!filename) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-8">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
          <div className="text-6xl mb-6 opacity-40">🧠</div>
          <h2 className="text-xl font-bold text-text-secondary mb-2">Second Brain</h2>
          <p className="text-sm text-text-muted max-w-xs leading-relaxed">
            Select a memory from the sidebar, or press{" "}
            <kbd className="px-1.5 py-0.5 bg-glass border border-border rounded text-[0.7rem] font-mono text-text-secondary">⌘K</kbd>{" "}
            to search across all your notes.
          </p>
        </motion.div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-accent-red text-sm">
        {error}
      </div>
    );
  }

  if (!data) return null;

  const badge = getBadge(filename);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={filename}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative"
      >
        {/* Document Header */}
        <div className="flex items-start justify-between mb-6 pb-4 border-b border-border">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <span className="text-xl">{getIcon(filename)}</span>
              <h1 className="text-xl font-bold text-text-primary tracking-tight truncate capitalize">
                {getTitle(filename)}
              </h1>
              <span className={`text-[0.6rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${badge.className}`}>
                {badge.label}
              </span>
            </div>
            <p className="text-xs text-text-muted mt-1 pl-9">
              Modified {new Date(data.modified).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
              {" · "}
              {formatSize(data.size)}
            </p>
          </div>

          {toc.length > 2 && (
            <button
              onClick={() => setShowTOC(!showTOC)}
              className="text-xs text-text-muted hover:text-text-secondary transition-colors px-2.5 py-1.5 rounded-lg
                hover:bg-glass-hover border border-transparent hover:border-border cursor-pointer flex-shrink-0"
            >
              {showTOC ? "Hide" : "Contents"}
            </button>
          )}
        </div>

        <div className="flex gap-6">
          {/* Table of Contents */}
          <AnimatePresence>
            {showTOC && toc.length > 2 && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 200, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex-shrink-0 overflow-hidden"
              >
                <div className="sticky top-4 space-y-0.5 pr-4 border-r border-border">
                  <p className="text-[0.6rem] font-semibold uppercase tracking-wider text-text-faint mb-2">
                    On this page
                  </p>
                  {toc.map((item, i) => (
                    <a
                      key={i}
                      href={`#${item.id}`}
                      className="block text-xs text-text-muted hover:text-accent transition-colors truncate py-0.5"
                      style={{ paddingLeft: `${(item.level - 1) * 0.75}rem` }}
                    >
                      {item.text}
                    </a>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Markdown Content */}
          <div className="flex-1 min-w-0 max-w-[680px]">
            <div className="markdown-body">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight, rehypeRaw]}
                components={{
                  h1: ({ children, ...props }) => {
                    const text = String(children);
                    const id = text
                      .toLowerCase()
                      .replace(/[^a-z0-9\s-]/g, "")
                      .replace(/\s+/g, "-");
                    return <h1 id={id} {...props}>{children}</h1>;
                  },
                  h2: ({ children, ...props }) => {
                    const text = String(children);
                    const id = text
                      .toLowerCase()
                      .replace(/[^a-z0-9\s-]/g, "")
                      .replace(/\s+/g, "-");
                    return <h2 id={id} {...props}>{children}</h2>;
                  },
                  h3: ({ children, ...props }) => {
                    const text = String(children);
                    const id = text
                      .toLowerCase()
                      .replace(/[^a-z0-9\s-]/g, "")
                      .replace(/\s+/g, "-");
                    return <h3 id={id} {...props}>{children}</h3>;
                  },
                }}
              >
                {data.content}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
