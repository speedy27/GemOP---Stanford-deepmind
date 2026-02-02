# RepoAtlas 🗺️

**Understand any codebase in minutes.** RepoAtlas turns source code into a complete, navigable, evidence-backed map of your system — powered by Gemini AI.

![Powered by Gemini](https://img.shields.io/badge/AI-Gemini%203%20Pro-4285F4?logo=google&logoColor=white)
![Next.js 14](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![License MIT](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **📊 Overview** | 60-second understanding: summary, tech stack, entry points, critical paths |
| **🗺️ Architecture Map** | Interactive dependency graphs powered by React Flow |
| **📦 Module Deep Dives** | Responsibilities, boundaries, business rules per module |
| **🎯 Critical Code** | Most important files ranked by centrality (PageRank, betweenness) |
| **📖 Reading Order** | Step-by-step onboarding path (7-10 files to understand the codebase) |
| **🔒 Security Snapshot** | Entry points inventory, auth middleware detection, secret pattern signals |
| **💬 Ask Gemini** | Context-aware Q&A with file references and code excerpts |
| **📤 Export** | Download as Markdown, Mermaid diagrams, or PDF |

---

## 🚀 Quick Start

### Prerequisites

- **Node.js 18+** (check with `node -v`)
- **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/repo-atlas.git
cd repo-atlas

# Install dependencies
npm install

# Start the app
npm run dev
```

Open **http://localhost:3000** in your browser.

### Get your Gemini API Key

1. Go to **[Google AI Studio](https://aistudio.google.com/)**
2. Sign in with your Google account
3. Click **"Get API Key"** → **"Create API Key"**
4. Copy the key (starts with `AIza...`)
5. Paste it in RepoAtlas when prompted

---

## 📖 How to Use

### Step 1: Upload Your Repository

Two options:
- **📁 Select Folder** — Click and choose your project directory
- **📦 Upload ZIP** — Drag & drop or click to upload a zipped repo

> Automatically ignored: `node_modules`, `dist`, `build`, `.git`, `venv`, `__pycache__`, etc.

### Step 2: Start Analysis

Click **"Start Analysis"** to let Gemini analyze your codebase:
- Detects languages and frameworks
- Identifies entry points (main, routes, CLI, workers)
- Maps critical code paths

### Step 3: Explore

Use the sidebar to navigate:

| Page | What you get |
|------|--------------|
| **Overview** | High-level summary, tech stack, where to start reading |
| **Architecture** | Interactive graph of modules and dependencies |
| **Modules** | Deep dive into each component |
| **Critical Code** | Top N most important files with explanations |
| **Reading Order** | "Read these 7 files in order to understand X" |
| **Security** | Entry points + auth middleware + potential secrets |
| **Ask Gemini** | Chat about any file, module, or the whole repo |

### Step 4: Export

Download your analysis:
- **ARCHITECTURE.md** — Full documentation
- **Mermaid diagrams** — Paste into GitHub/Notion
- **PDF** — Share with your team

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| [Next.js 14](https://nextjs.org/) | React framework (App Router) |
| [TypeScript](https://www.typescriptlang.org/) | Type safety |
| [TailwindCSS](https://tailwindcss.com/) | Styling |
| [shadcn/ui](https://ui.shadcn.com/) | UI components |
| [Zustand](https://zustand-demo.pmnd.rs/) | State management |
| [React Flow](https://reactflow.dev/) | Interactive graphs |
| [Gemini API](https://ai.google.dev/) | AI analysis (gemini-3-pro-preview) |
| [JSZip](https://stuk.github.io/jszip/) | ZIP extraction |
| [Tree-sitter](https://tree-sitter.github.io/) | Code parsing (WASM) |

---

## 📁 Project Structure

```
repo-atlas/
├── src/
│   ├── app/                    # Next.js pages
│   │   ├── page.tsx            # Landing page (upload)
│   │   └── (analysis)/         # Analysis views
│   │       ├── overview/       # Level 0: 60-second understanding
│   │       ├── architecture/   # Level 1: dependency graphs
│   │       ├── modules/        # Level 2: deep dives
│   │       ├── critical/       # Critical code map
│   │       ├── reading-order/  # Guided learning path
│   │       ├── security/       # Security snapshot
│   │       ├── ask/            # AI Q&A chat
│   │       └── export/         # Download docs
│   │
│   ├── components/
│   │   ├── ui/                 # Buttons, cards, badges...
│   │   ├── upload/             # Folder picker, ZIP upload
│   │   ├── graph/              # React Flow nodes/edges
│   │   └── layout/             # Sidebar, header
│   │
│   ├── lib/
│   │   ├── gemini/             # API client, schemas, prompts
│   │   ├── ingestion/          # File reading, filtering
│   │   ├── parser/             # Tree-sitter integration
│   │   └── graph/              # Centrality algorithms
│   │
│   ├── stores/                 # Zustand stores
│   │   ├── repo-store.tsx      # Repository data
│   │   ├── analysis-store.tsx  # Analysis results
│   │   ├── graph-store.tsx     # Graph state
│   │   └── chat-store.tsx      # Q&A messages
│   │
│   └── types/                  # TypeScript definitions
│
└── public/wasm/                # Tree-sitter WASM files
```

---

## 🔐 Anti-Hallucination Policy

RepoAtlas enforces **evidence-backed analysis**:

✅ Every claim includes **file paths + code excerpts**
✅ Returns "Not determinable from static analysis" when uncertain
✅ Call graphs labeled **"approximate"** for dynamic languages (JS, Python)
❌ Never fabricates file paths or invents code

---

## 🌍 Supported Languages

| Language | Extensions | Parsing |
|----------|------------|---------|
| TypeScript | `.ts`, `.tsx`, `.mts` | ✅ Tree-sitter |
| JavaScript | `.js`, `.jsx`, `.mjs` | ✅ Tree-sitter |
| Python | `.py`, `.pyw` | ✅ Tree-sitter |
| Go | `.go` | ✅ Tree-sitter |
| Rust | `.rs` | 🔄 Coming soon |
| Java | `.java` | 🔄 Coming soon |

---

## 📋 Roadmap

### ✅ Done (Phase 1)
- [x] File upload (folder + ZIP)
- [x] Ignore pattern filtering
- [x] File tree preview
- [x] Landing page with features
- [x] Sidebar navigation
- [x] All page structures
- [x] Zustand stores
- [x] TypeScript types

### 🔄 In Progress (Phase 2)
- [ ] Gemini API client integration
- [ ] Structured JSON outputs
- [ ] Real overview analysis

### 📅 Planned (Phase 3+)
- [ ] Tree-sitter code parsing
- [ ] React Flow architecture graph
- [ ] Module deep dives
- [ ] Critical code detection
- [ ] Reading order generation
- [ ] Security analysis
- [ ] Q&A chat interface
- [ ] Export to Markdown/PDF
- [ ] CLI agent for large repos

---

## 🧑‍💻 Development

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<p align="center">
  <strong>Built with ❤️ </strong>
</p>
