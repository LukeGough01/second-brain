"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface QuickAddProps {
  onSaved: (filename: string) => void;
}

export default function QuickAdd({ onSaved }: QuickAddProps) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<"daily" | "long-term">("daily");
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!content.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/memory/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim(), category }),
      });
      const data = await res.json();
      if (data.success) {
        setContent("");
        setOpen(false);
        onSaved(data.saved);
      }
    } catch {
      // silent fail
    }
    setSaving(false);
  }

  return (
    <>
      {/* Floating Add Button */}
      <motion.button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-gradient-to-br from-accent to-accent-purple
          text-white shadow-lg shadow-accent/25 flex items-center justify-center text-xl font-bold
          hover:shadow-xl hover:shadow-accent/35 transition-shadow z-40 cursor-pointer"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        +
      </motion.button>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-24 right-6 w-96 z-50"
            >
              <div className="bg-bg-secondary/95 backdrop-blur-xl border border-border rounded-2xl shadow-2xl p-5">
                <h3 className="text-sm font-bold text-text-primary mb-3 flex items-center gap-2">
                  <span>✨</span> Quick Add Memory
                </h3>

                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="What do you want to remember?"
                  rows={4}
                  className="w-full bg-glass border border-border rounded-xl px-3.5 py-2.5 text-sm text-text-primary
                    placeholder:text-text-faint outline-none resize-none focus:border-accent/30 transition-colors"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save();
                    if (e.key === "Escape") setOpen(false);
                  }}
                />

                <div className="flex items-center gap-2 mt-3">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as "daily" | "long-term")}
                    className="flex-1 bg-glass border border-border rounded-lg px-3 py-2 text-xs text-text-secondary
                      outline-none cursor-pointer"
                  >
                    <option value="daily">📅 Today&apos;s Journal</option>
                    <option value="long-term">⭐ Long-Term Memory</option>
                  </select>

                  <button
                    onClick={() => setOpen(false)}
                    className="px-3 py-2 text-xs text-text-muted hover:text-text-secondary transition-colors
                      rounded-lg hover:bg-glass-hover cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={save}
                    disabled={saving || !content.trim()}
                    className="px-4 py-2 bg-accent-green/20 text-accent-green text-xs font-semibold rounded-lg
                      hover:bg-accent-green/30 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed
                      flex items-center gap-1.5"
                  >
                    {saving ? (
                      <div className="w-3 h-3 border-2 border-accent-green/30 border-t-accent-green rounded-full animate-spin" />
                    ) : (
                      "Save"
                    )}
                  </button>
                </div>

                <p className="text-[0.6rem] text-text-faint mt-2 text-right">
                  ⌘↵ to save · ESC to cancel
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
