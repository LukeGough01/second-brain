"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import Sidebar from "@/components/Sidebar";
import DocumentViewer from "@/components/DocumentViewer";
import SearchModal from "@/components/SearchModal";
import QuickAdd from "@/components/QuickAdd";
import type { MemoryListResponse } from "@/lib/types";

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

export default function Home() {
  const [data, setData] = useState<MemoryListResponse | null>(null);
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const fetchData = useCallback(async (selectFile?: string) => {
    try {
      const res = await fetch("/api/memory/list");
      const d: MemoryListResponse = await res.json();
      setData(d);

      if (selectFile) {
        setActiveFile(selectFile);
      } else if (!activeFile && d.groups.today.length > 0) {
        setActiveFile(d.groups.today[0].filename);
      }
    } catch {
      // silent
    }
    setLoading(false);
  }, [activeFile]);

  useEffect(() => {
    fetchData();
    // Refresh every 30s
    const interval = setInterval(() => fetchData(), 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  // Cmd+K
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  function handleSaved(filename: string) {
    showToast(`✅ Saved to ${filename}`);
    fetchData(filename);
  }

  // Stats
  const dailyCount = data?.files.filter((f) => f.type === "daily").length || 0;
  const brainCount = data?.files.filter((f) => f.type === "brain").length || 0;
  const totalSize = data?.files.reduce((a, f) => a + (f.size || 0), 0) || 0;

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Top Bar */}
      <header className="flex-shrink-0 h-12 bg-bg/80 backdrop-blur-xl border-b border-border flex items-center px-4 gap-3 z-30">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-glass-hover text-text-muted
            hover:text-text-secondary transition-all cursor-pointer text-sm"
        >
          {sidebarOpen ? "◧" : "☰"}
        </button>

        <div className="flex items-center gap-2">
          <span className="text-sm">🧠</span>
          <span className="text-sm font-bold bg-gradient-to-r from-accent to-accent-purple bg-clip-text text-transparent">
            Second Brain
          </span>
        </div>

        <div className="flex-1" />

        {/* Search trigger */}
        <button
          onClick={() => setSearchOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-glass hover:bg-glass-hover border border-border
            hover:border-border-hover rounded-lg transition-all cursor-pointer group"
        >
          <svg className="w-3.5 h-3.5 text-text-faint group-hover:text-text-muted transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span className="text-xs text-text-faint group-hover:text-text-muted transition-colors">Search</span>
          <kbd className="text-[0.6rem] text-text-faint bg-glass px-1.5 py-0.5 rounded border border-border font-mono ml-4">⌘K</kbd>
        </button>

        {/* Stats pills */}
        <div className="hidden md:flex items-center gap-2 text-[0.65rem] text-text-faint">
          <span className="flex items-center gap-1 px-2 py-1 bg-glass rounded-md">
            📅 {dailyCount}
          </span>
          <span className="flex items-center gap-1 px-2 py-1 bg-glass rounded-md">
            🧬 {brainCount}
          </span>
          <span className="flex items-center gap-1 px-2 py-1 bg-glass rounded-md">
            💾 {formatSize(totalSize)}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <motion.aside
          initial={false}
          animate={{
            width: sidebarOpen ? 280 : 0,
            opacity: sidebarOpen ? 1 : 0,
          }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="flex-shrink-0 overflow-hidden border-r border-border bg-bg-secondary/50"
        >
          <div className="w-[280px] h-full overflow-y-auto py-3 px-2">
            <Sidebar data={data} activeFile={activeFile} onSelect={setActiveFile} loading={loading} />
          </div>
        </motion.aside>

        {/* Document Area */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-8 py-8">
            <DocumentViewer filename={activeFile} />
          </div>
        </main>
      </div>

      {/* Search Modal */}
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} onSelect={(f) => setActiveFile(f)} />

      {/* Quick Add FAB */}
      <QuickAdd onSaved={handleSaved} />

      {/* Toast */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: toast ? 1 : 0, y: toast ? 0 : 20 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-bg-secondary/95 backdrop-blur-xl border border-accent-green/30
          text-accent-green px-5 py-2.5 rounded-xl text-sm font-semibold shadow-lg z-50 pointer-events-none"
      >
        {toast}
      </motion.div>
    </div>
  );
}
