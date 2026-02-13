"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { MemoryListResponse, MemoryFile } from "@/lib/types";

interface SidebarProps {
  data: MemoryListResponse | null;
  activeFile: string | null;
  onSelect: (filename: string) => void;
  loading: boolean;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

function formatMonthKey(key: string): string {
  const parts = key.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months[parseInt(parts[1]) - 1] + " " + parts[0];
}

function SidebarItem({
  file,
  active,
  onClick,
  icon,
  variant = "default",
}: {
  file: MemoryFile;
  active: boolean;
  onClick: () => void;
  icon: string;
  variant?: "default" | "gold" | "lavender";
}) {
  const variantStyles = {
    default: active
      ? "bg-accent/10 text-accent border-accent/20"
      : "text-text-secondary hover:bg-glass-hover hover:text-text-primary border-transparent",
    gold: active
      ? "bg-accent-gold/12 text-accent-gold border-accent-gold/20"
      : "text-accent-gold/70 hover:bg-accent-gold/8 hover:text-accent-gold border-transparent",
    lavender: active
      ? "bg-accent-lavender/12 text-accent-lavender border-accent-lavender/20"
      : "text-accent-lavender/70 hover:bg-accent-lavender/8 hover:text-accent-lavender border-transparent",
  };

  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-[0.82rem]
        transition-all duration-200 border group cursor-pointer
        ${variantStyles[variant]}`}
    >
      <span className="text-sm flex-shrink-0 w-5 text-center">{icon}</span>
      <span className="flex-1 truncate">{file.label}</span>
      <span className="text-[0.65rem] opacity-50 flex-shrink-0 group-hover:opacity-70 transition-opacity">
        {file.relative || formatSize(file.size)}
      </span>
    </motion.button>
  );
}

function CollapsibleGroup({
  label,
  children,
  defaultOpen = true,
  count,
}: {
  label: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  count: number;
}) {
  const [open, setOpen] = useState(defaultOpen);

  if (count === 0) return null;

  return (
    <div className="mt-1">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-2.5 py-1.5 text-[0.65rem] font-semibold uppercase tracking-wider
          text-text-faint hover:text-text-muted transition-colors w-full cursor-pointer"
      >
        <motion.span
          animate={{ rotate: open ? 0 : -90 }}
          transition={{ duration: 0.15 }}
          className="text-[0.5rem]"
        >
          ▼
        </motion.span>
        {label}
        <span className="ml-auto text-[0.6rem] opacity-50">{count}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="space-y-0.5 pb-1">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Sidebar({ data, activeFile, onSelect, loading }: SidebarProps) {
  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="w-5 h-5 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  const ltm = data.files.find((f) => f.filename === "MEMORY.md");
  const brainFiles = data.files.filter((f) => f.type === "brain");

  // Group brain files by category
  const brainByCategory: Record<string, MemoryFile[]> = {};
  brainFiles.forEach((f) => {
    const cat = f.category || "root";
    if (!brainByCategory[cat]) brainByCategory[cat] = [];
    brainByCategory[cat].push(f);
  });

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="px-3 pt-1 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="text-lg">🧠</span>
          <div>
            <h2 className="text-sm font-bold text-text-primary tracking-tight">Second Brain</h2>
            <p className="text-[0.65rem] text-text-muted">{data.total} memories</p>
          </div>
        </div>
      </div>

      {/* Long-Term Memory */}
      {ltm && (
        <>
          <SidebarItem
            file={ltm}
            active={activeFile === "MEMORY.md"}
            onClick={() => onSelect("MEMORY.md")}
            icon="⭐"
            variant="gold"
          />
          <div className="h-px bg-border mx-2 my-2" />
        </>
      )}

      {/* Today */}
      {data.groups.today.length > 0 && (
        <div>
          <div className="px-2.5 py-1.5 text-[0.65rem] font-semibold uppercase tracking-wider text-text-faint">
            Today
          </div>
          <div className="space-y-0.5">
            {data.groups.today.map((f) => (
              <SidebarItem key={f.filename} file={f} active={activeFile === f.filename} onClick={() => onSelect(f.filename)} icon="📝" />
            ))}
          </div>
        </div>
      )}

      {/* Yesterday */}
      <CollapsibleGroup label="Yesterday" count={data.groups.yesterday.length}>
        {data.groups.yesterday.map((f) => (
          <SidebarItem key={f.filename} file={f} active={activeFile === f.filename} onClick={() => onSelect(f.filename)} icon="📝" />
        ))}
      </CollapsibleGroup>

      {/* This Week */}
      <CollapsibleGroup label="This Week" count={data.groups.thisWeek.length}>
        {data.groups.thisWeek.map((f) => (
          <SidebarItem key={f.filename} file={f} active={activeFile === f.filename} onClick={() => onSelect(f.filename)} icon="📝" />
        ))}
      </CollapsibleGroup>

      {/* This Month */}
      <CollapsibleGroup label="This Month" count={data.groups.thisMonth.length} defaultOpen={false}>
        {data.groups.thisMonth.map((f) => (
          <SidebarItem key={f.filename} file={f} active={activeFile === f.filename} onClick={() => onSelect(f.filename)} icon="📝" />
        ))}
      </CollapsibleGroup>

      {/* Older months */}
      {Object.keys(data.groups.older)
        .sort()
        .reverse()
        .map((monthKey) => (
          <CollapsibleGroup key={monthKey} label={formatMonthKey(monthKey)} count={data.groups.older[monthKey].length} defaultOpen={false}>
            {data.groups.older[monthKey].map((f) => (
              <SidebarItem key={f.filename} file={f} active={activeFile === f.filename} onClick={() => onSelect(f.filename)} icon="📝" />
            ))}
          </CollapsibleGroup>
        ))}

      {/* Brain Documents */}
      {brainFiles.length > 0 && (
        <>
          <div className="h-px bg-border mx-2 my-2" />
          <div className="px-2.5 py-1.5 text-[0.65rem] font-semibold uppercase tracking-wider text-text-faint">
            🧬 Brain Docs
          </div>
          {Object.keys(brainByCategory)
            .sort()
            .map((cat) => (
              <CollapsibleGroup key={cat} label={cat} count={brainByCategory[cat].length} defaultOpen={false}>
                {brainByCategory[cat].map((f) => (
                  <SidebarItem
                    key={f.filename}
                    file={f}
                    active={activeFile === f.filename}
                    onClick={() => onSelect(f.filename)}
                    icon="📄"
                    variant="lavender"
                  />
                ))}
              </CollapsibleGroup>
            ))}
        </>
      )}
    </div>
  );
}
