"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { SearchResult } from "@/lib/types";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (filename: string) => void;
}

function getTypeColor(type: string): string {
  if (type === "long-term") return "text-accent-gold";
  if (type === "brain") return "text-accent-lavender";
  return "text-accent";
}

function getTypeIcon(type: string): string {
  if (type === "long-term") return "⭐";
  if (type === "brain") return "🧬";
  return "📝";
}

function highlightMatch(text: string, query: string): React.ReactNode {
  if (!query) return text;
  const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={i}>{part}</mark>
    ) : (
      part
    )
  );
}

export default function SearchModal({ open, onClose, onSelect }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setResults([]);
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const doSearch = useCallback((q: string) => {
    if (!q.trim() || q.trim().length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    fetch(`/api/memory/search?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d) => {
        setResults(d.results || []);
        setSelectedIdx(0);
      })
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, []);

  function handleInput(val: string) {
    setQuery(val);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => doSearch(val), 200);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(i + 1, Math.min(results.length - 1, 19)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results.length > 0) {
      e.preventDefault();
      onSelect(results[selectedIdx].filename);
      onClose();
    } else if (e.key === "Escape") {
      onClose();
    }
  }

  // Global Cmd+K / Ctrl+K
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (open) onClose();
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-[15vh] left-1/2 -translate-x-1/2 w-full max-w-xl z-50"
          >
            <div className="bg-bg-secondary/95 backdrop-blur-xl border border-border rounded-2xl shadow-2xl overflow-hidden">
              {/* Search Input */}
              <div className="flex items-center gap-3 px-5 border-b border-border">
                <svg className="w-4 h-4 text-text-muted flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => handleInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search all memories..."
                  className="flex-1 bg-transparent py-4 text-sm text-text-primary outline-none placeholder:text-text-faint"
                />
                {loading && <div className="w-4 h-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />}
                <kbd className="text-[0.6rem] text-text-faint bg-glass px-1.5 py-0.5 rounded border border-border font-mono">ESC</kbd>
              </div>

              {/* Results */}
              <div className="max-h-[50vh] overflow-y-auto">
                {query.trim().length >= 2 && results.length === 0 && !loading && (
                  <div className="px-5 py-8 text-center text-sm text-text-muted">
                    No results found for &ldquo;{query}&rdquo;
                  </div>
                )}

                {results.slice(0, 20).map((r, i) => (
                  <button
                    key={`${r.filename}-${r.line}-${i}`}
                    onClick={() => {
                      onSelect(r.filename);
                      onClose();
                    }}
                    onMouseEnter={() => setSelectedIdx(i)}
                    className={`w-full text-left px-5 py-3 flex items-start gap-3 transition-colors cursor-pointer
                      ${i === selectedIdx ? "bg-glass-active" : "hover:bg-glass-hover"}`}
                  >
                    <span className="text-sm mt-0.5 flex-shrink-0">{getTypeIcon(r.type)}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-semibold ${getTypeColor(r.type)}`}>
                          {r.filename}
                        </span>
                        <span className="text-[0.6rem] text-text-faint">line {r.line}</span>
                      </div>
                      <div className="text-xs text-text-secondary mt-0.5 truncate">
                        {highlightMatch(r.text, query)}
                      </div>
                    </div>
                    {i === selectedIdx && (
                      <kbd className="text-[0.55rem] text-text-faint bg-glass px-1 py-0.5 rounded border border-border font-mono flex-shrink-0 mt-1">
                        ↵
                      </kbd>
                    )}
                  </button>
                ))}

                {results.length > 20 && (
                  <div className="px-5 py-2 text-center text-[0.7rem] text-text-faint border-t border-border">
                    +{results.length - 20} more results
                  </div>
                )}
              </div>

              {/* Footer */}
              {query.trim().length < 2 && (
                <div className="px-5 py-3 border-t border-border flex items-center gap-4 text-[0.65rem] text-text-faint">
                  <span className="flex items-center gap-1">
                    <kbd className="px-1 py-0.5 bg-glass rounded border border-border font-mono">↑↓</kbd> navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="px-1 py-0.5 bg-glass rounded border border-border font-mono">↵</kbd> open
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="px-1 py-0.5 bg-glass rounded border border-border font-mono">esc</kbd> close
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
