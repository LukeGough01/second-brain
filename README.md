# 🧠 Second Brain — Memory Vault

A stunning, searchable memory vault built with Next.js. Daily journals, long-term memory, and brain documents in one beautiful interface.

## Features

- **🔍 ⌘K Command Palette** — Instant fuzzy search across all memories with keyboard navigation
- **📅 Smart Sidebar** — Auto-grouped by Today/Yesterday/This Week/This Month with smooth animations
- **⭐ Long-Term Memory** — Gold-highlighted curated knowledge base
- **🧬 Brain Docs** — Categorized brain documents (concepts, strategic, workflows)
- **✨ Quick Add** — Floating FAB for instant memory capture
- **📖 Beautiful Markdown** — Full GFM support with syntax highlighting and table of contents
- **🎨 Stunning Design** — Glass-morph dark theme with gradient accents, Framer Motion animations

## Tech Stack

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS** (utility-first styling)
- **Framer Motion** (smooth animations)
- **react-markdown** + remark-gfm + rehype-highlight (markdown rendering)
- **gray-matter** (frontmatter parsing)

## Data Sources

| Source | Path | Description |
|--------|------|-------------|
| Long-Term Memory | `MEMORY.md` | Curated knowledge base |
| Daily Journals | `memory/YYYY-MM-DD.md` | Daily notes and logs |
| Brain Docs | `brain/**/*.md` | Categorized documents |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/memory/list` | List all files with metadata & grouping |
| GET | `/api/memory/read/[filename]` | Read a specific memory file |
| POST | `/api/memory/add` | Add memory (`{content, category}`) |
| GET | `/api/memory/search?q=` | Full-text search across all files |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `WORKSPACE_PATH` | `/home/luke/.openclaw/workspace` | Path to workspace with memory files |

## Development

```bash
npm install
npm run dev
# → http://localhost:3000
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘K` / `Ctrl+K` | Open search |
| `↑↓` | Navigate search results |
| `Enter` | Open selected result |
| `Escape` | Close modals |
| `⌘Enter` | Save memory (in quick add) |
