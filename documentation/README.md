# PlotCore AI — Documentation Hub

> **AI-Powered Animated Storytelling Studio**  
> IBM Hackathon Submission · Full-Stack Next.js Web Application

---

## Table of Contents

1. [Project Overview](./PROJECT_OVERVIEW.md)
2. [Architecture](./ARCHITECTURE.md)
3. [Getting Started](./GETTING_STARTED.md)
4. [Features & Workflow](./FEATURES.md)
5. [Component Library](./COMPONENTS.md)
6. [AI Features](./AI_FEATURES.md)
7. [Design System](./DESIGN_SYSTEM.md)
8. [API Reference](./API_REFERENCE.md)
9. [Deployment](./DEPLOYMENT.md)
10. [Roadmap](./ROADMAP.md)

---

## Quick Start

```bash
# Install dependencies
npm install

# Run development server (Turbopack)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint
npm run lint
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## Tech Stack (Current)

| Layer | Technology | Version |
| --- | --- | --- |
| Framework | Next.js (App Router + Turbopack) | 16.2.10 |
| UI Library | React | 19.2.4 |
| Language | TypeScript | 5+ |
| Styling | Pure CSS custom properties + Tailwind CSS v4 | 4+ |
| Icons | lucide-react | ^1.24.0 |
| Animation | framer-motion | ^12.42.2 |
| Charts | recharts | ^3.9.2 |
| UI Primitives | Radix UI | latest |
| AI Engine | Python 3.11 + FastAPI + LLM backends | 0.1.0 |

---

## Repository Layout

```text
plotcore-ai/
├── src/
│   ├── app/              ← 20 implemented App Router page files
│   ├── components/
│   │   ├── layout/       ← AppShell, Sidebar, Header, MainContent
│   │   ├── pabu/         ← PabuFloater + PabuLive assistants
│   │   ├── projects/     ← ProjectCard
│   │   ├── studio/       ← FeaturePage
│   │   └── ui/           ← Card, Button, Badge, PageHeader
│   ├── context/
│   │   ├── ThemeContext.tsx
│   │   ├── SidebarContext.tsx
│   │   └── PabuContext.tsx    ← NEW
│   └── lib/              ← types.ts, utils.ts, mock-data.ts, plans.ts
├── public/               ← Static images and logos
├── backend/pabu-ai/      ← Python PABU AI backend
│   ├── pabu_engine.py
│   ├── config.py
│   ├── requirements.txt
│   ├── pyrightconfig.json
│   ├── prompts/
│   │   └── system_prompt.txt
│   ├── api/
│   │   └── server.py     ← FastAPI server
│   └── training/
│       ├── trainer.py    ← LoRA fine-tuning
│       ├── dataset_builder.py
│       └── data/         ← Drop .jsonl training files here
└── documentation/        ← This folder
```

---

## About PlotCore AI

PlotCore AI is an **end-to-end AI animation production studio** — the first platform that combines character creation, voice synthesis, world building, scripting, scene planning, AI quality review, and distribution into a single unified workspace.

### Why It Stands Out

| Traditional Workflow | PlotCore AI |
| --- | --- |
| ChatGPT for scripts | Built-in AI Script Editor |
| Midjourney for images | Integrated Character & World Generator |
| ElevenLabs for voices | Voice Studio with Transform Engine |
| Runway for video | AI Animation Production Pipeline |
| CapCut for editing | Scene Builder + Storyboard |
| Manual QA | PABU AI Director (Automated Review + Global Chat) |

---

## Changelog

### Session 4 — PABU Global Assistant + AI Engine

- **PABU Dashboard card removed** — replaced with a floating global assistant
- **`PabuFloater` component** — fixed FAB button (bottom-right, pulsing rings), slide-in chat panel with route-aware suggestions, capability pills, thinking dots, minimise support
- **`PabuContext`** — global open/close state wired into `AppShell`
- **`backend/pabu-ai/`** — Python 3.11 backend: `pabu_engine.py`, `config.py`, FastAPI `server.py`, LoRA fine-tuning `trainer.py`, `dataset_builder.py`, `requirements.txt`, and `pyrightconfig.json`
- **`backend/pabu-ai/config.py`** — `dotenv` import guarded with `try/except ImportError` + `# type: ignore[import-untyped]` to resolve Pyright `reportMissingImports` error

### Latest implementation update — PABU Live

- **`PabuLive` component** — opt-in floating voice assistant with browser speech recognition and speech synthesis
- **Optional screen context** — browser-managed screen sharing sends a sampled frame to `POST /chat/image` every 10 seconds while Live is enabled
- **Expanded PABU API** — chat streaming, image chat, greeting, transcription, speech, and conversation-memory endpoints are available from the FastAPI service

### Session 3 — Dashboard & Sidebar Desktop Fit

- **Sidebar collapse button** — made fully visible using `sb-inner` overflow clip wrapper; toggle pill styled with brand-hover, `z-index: 60`
- **Dashboard two-column layout** — breakpoint raised to `≤1100px`; aside is now `position: sticky`, scrolls independently
- **`page-content`** — padding increased, `max-inline-size: 1600px` added for ultra-wide monitors
- **`main-content`** — uses `overflow-x: clip` to prevent scrollbar without clipping the sidebar pill

### Session 2 — Commercial Section Dual Banner

- **Landing page commercial section** redesigned from single full-width banner to a side-by-side dual-panel layout
- **Panel A** (`hero-commercial.jpg`, 60% width) — animated ads copy + CTAs
- **Panel B** (`hero-liveaction.jpg`, 40% width) — Live-Action Studio copy
- Stacks vertically on `≤900px` with `border-bottom` separator

### Session 1 — Foundation & Font

- **Turbopack stale cache fix** — deleted `.next` to resolve `AppPageLoaderTree` panic
- **System font stack** — updated `body` font-family to the full canonical stack: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji"`

---

© 2026 PlotCore AI · Built for IBM Hackathon
