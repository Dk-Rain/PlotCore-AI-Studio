# Architecture — PlotCore AI

## Technology Stack

### Frontend (Current Build)

| Technology | Version | Purpose |
| --- | --- | --- |
| Next.js (App Router) | 16.2.10 | React framework, file-based routing |
| Turbopack | Built-in | Fast dev & production bundler |
| React | 19.2.4 | UI component library |
| TypeScript | 5+ | Type safety |
| Tailwind CSS v4 | 4+ | Utility classes via `@tailwindcss/postcss` |
| CSS Custom Properties | — | Theme tokens (light/dark) |
| lucide-react | ^1.24.0 | Icon library |
| framer-motion | ^12.42.2 | Animations |
| recharts | ^3.9.2 | Data visualisation |
| Radix UI | latest | Accessible headless primitives |
| clsx + tailwind-merge | latest | Class merging utility |

### PABU AI Engine (New — Python Backend)

| Technology | Version | Purpose |
| --- | --- | --- |
| Python | 3.11+ | Engine runtime |
| FastAPI | >=0.111.0 | HTTP API server for the Next.js frontend |
| Uvicorn | >=0.29.0 | ASGI server |
| OpenAI SDK | >=1.30.0 | Primary LLM (GPT-4o) |
| Anthropic SDK | >=0.26.0 | Fallback LLM (Claude) |
| Google Generative AI | >=0.5.0 | Multimodal (Gemini) |
| HuggingFace Transformers | >=4.41.0 | Local model / fine-tuning |
| PEFT | >=0.11.0 | LoRA adapter training |
| python-dotenv | >=1.0.0 | Environment variable loading |

### Planned Backend (Production)

| Technology | Purpose |
| --- | --- |
| IBM Watson AI | Story generation, character intelligence |
| IBM Cloud Functions | Serverless rendering orchestration |
| IBM Object Storage | Video / asset storage |
| PostgreSQL | Project and user data |
| Redis | Session management, render queues |
| WebSockets | Real-time render progress |

---

## Project Structure

```text
plotcore-ai/
├── src/
│   ├── app/                              # Next.js App Router
│   │   ├── page.tsx                      # Landing / home page
│   │   ├── layout.tsx                    # Root layout (providers)
│   │   ├── globals.css                   # Global theme tokens + base styles
│   │   ├── favicon.ico
│   │   ├── icon.png / apple-icon.png
│   │   │
│   │   ├── auth/                         # Sign-in / Sign-up (dynamic)
│   │   │   ├── page.tsx
│   │   │   └── AuthPageClient.tsx
│   │   │
│   │   ├── dashboard/                    # Main dashboard
│   │   │   ├── page.tsx                  # Hero + workflow + projects grid
│   │   │   ├── dashboard.css             # Dashboard-scoped styles
│   │   │   └── settings/page.tsx         # Profile & billing settings
│   │   │
│   │   ├── projects/
│   │   │   ├── page.tsx                  # All projects
│   │   │   ├── new/page.tsx              # 5-step new project wizard
│   │   │   └── [id]/page.tsx             # Project detail (dynamic)
│   │   │
│   │   ├── story-ideas/page.tsx          # AI story idea generator
│   │   │
│   │   ├── characters/page.tsx           # Character Studio
│   │   ├── voices/page.tsx               # Voice Studio
│   │   ├── worlds/page.tsx               # World Builder
│   │   ├── script/page.tsx               # Script Editor
│   │   ├── scenes/page.tsx               # Scene Builder
│   │   ├── storyboard/page.tsx           # Visual Storyboard
│   │   │
│   │   ├── ai-director/page.tsx          # PABU AI Director review
│   │   ├── generate/page.tsx             # Production pipeline
│   │   ├── render-queue/page.tsx         # Render job monitor
│   │   │
│   │   ├── export/page.tsx               # Export manager
│   │   ├── share/page.tsx                # Share & publish
│   │   └── analytics/page.tsx            # Analytics dashboard
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.tsx              # Public vs. app layout switch + PabuProvider
│   │   │   ├── Sidebar.tsx               # Collapsible nav sidebar (sb-inner fix)
│   │   │   ├── Header.tsx                # Top bar (search, theme, CTA)
│   │   │   └── MainContent.tsx           # Responsive content wrapper
│   │   ├── pabu/                         # ← NEW
│   │   │   └── PabuFloater.tsx           # Global PABU AI assistant floater
│   │   ├── projects/
│   │   │   └── ProjectCard.tsx           # Grid card + list item variants
│   │   ├── studio/
│   │   │   └── FeaturePage.tsx           # Legacy shared feature layout
│   │   └── ui/
│   │       └── index.tsx                 # Card, Button, Badge, PageHeader
│   │
│   ├── context/
│   │   ├── ThemeContext.tsx              # dark/light, persisted to localStorage
│   │   ├── SidebarContext.tsx            # collapsed + mobileOpen state
│   │   └── PabuContext.tsx               # ← NEW — PABU panel open/close state
│   │
│   └── lib/
│       ├── plans.ts                      # ⭐ Single source of truth for pricing
│       ├── types.ts                      # TypeScript interfaces
│       ├── mock-data.ts                  # Demo data (projects, characters, etc.)
│       └── utils.ts                      # cn(), formatDuration(), formatTimeAgo(), truncate()
│
├── public/
│   ├── plotcore-logo.png
│   ├── panda-logo.png
│   ├── hero-commercial.jpg               # Commercial section panel A
│   ├── hero-liveaction.jpg               # Commercial section panel B (NEW)
│   ├── hero-panda.jpg
│   └── project-*.jpg
│
├── backend/
│   └── pabu-ai/                          # Python PABU AI backend
│   ├── pabu_engine.py                    # Core orchestrator (LLM routing)
│   ├── config.py                         # All API keys + model config via .env
│   ├── requirements.txt                  # Python dependencies
│   ├── pyrightconfig.json                # Pyright type checker config
│   ├── prompts/
│   │   └── system_prompt.txt             # PABU persona & director instructions
│   ├── api/
│   │   └── server.py                     # FastAPI server (:8000)
│   └── training/
│       ├── trainer.py                    # LoRA fine-tuning loop
│       ├── dataset_builder.py            # PlotCore export → JSONL converter
│       └── data/                         # Place .jsonl training files here
│
├── documentation/                        # All project docs
├── next.config.ts                        # Turbopack config + image remote patterns
├── postcss.config.mjs                    # @tailwindcss/postcss
├── tsconfig.json
└── package.json
```

---

## Routing

| Route | Type | Component |
| --- | --- | --- |
| `/` | Static | Landing / pricing page |
| `/auth` | Dynamic | Sign-in / Sign-up |
| `/dashboard` | Static | Overview dashboard |
| `/dashboard/settings` | Static | Profile & billing |
| `/projects` | Static | Projects library |
| `/projects/new` | Static | New project wizard |
| `/projects/[id]` | Dynamic | Project detail |
| `/story-ideas` | Static | AI idea generator |
| `/characters` | Static | Character Studio |
| `/voices` | Static | Voice Studio |
| `/worlds` | Static | World Builder |
| `/script` | Static | Script Editor |
| `/scenes` | Static | Scene Builder |
| `/storyboard` | Static | Visual Storyboard |
| `/ai-director` | Static | PABU AI Director |
| `/generate` | Static | Production pipeline |
| `/render-queue` | Static | Render job monitor |
| `/export` | Static | Export manager |
| `/share` | Static | Share & publish |
| `/analytics` | Static | Analytics dashboard |

**Implemented page files: 20.** Rendering mode is determined by the current Next.js build and route implementation.

---

## Layout System

```text
RootLayout (layout.tsx)
  └── ThemeProvider
        └── SidebarProvider
              └── AppShell
                    ├── [Public path /  or /auth]  → renders children only
                    └── [App path]
                          ├── PabuProvider            ← NEW
                          │     ├── Sidebar
                          │     ├── MainContent
                          │     │     ├── Header
                          │     │     └── <page content>
                          │     └── PabuFloater       ← NEW (fixed bottom-right)
```

`AppShell` checks `pathname` against `PUBLIC_PATHS = ["/", "/auth"]`. If the path is public, the shell is bypassed entirely so landing and auth pages render full-screen without the sidebar or PABU floater.

---

## Sidebar Architecture (Updated)

The sidebar uses a two-layer approach to solve the collapse-button visibility problem:

```html
<aside class="sidebar">              ← overflow: visible, handles width transition
  <div class="sb-inner">            ← overflow: hidden, carries bg + border-right
    ... logo, nav, pro banner, user row ...
  </div>
  <button class="sb-collapse-btn">  ← sits outside sb-inner, overhangs the edge
    ChevronLeft / ChevronRight
  </button>
</aside>
```

This ensures the collapse pill is never clipped by `overflow: hidden` while all internal nav content is correctly bounded.

---

## PABU Engine Architecture

```text
Next.js Frontend (PabuFloater)
         │
         │  POST /chat  { message, context, history }
         ▼
FastAPI Server  (backend/pabu-ai/api/server.py  :8000)
         │
         ▼
pabu_engine.chat()
         │
         ├── USE_LOCAL_MODEL=true  →  Ollama (local, any model)
         ├── PABU_CORE_LLM=openai    →  OpenAI GPT-4o
         ├── PABU_CORE_LLM=anthropic →  Claude 3.5 Sonnet
         └── PABU_CORE_LLM=gemini    →  Gemini 1.5 Pro
```

`PabuLive.tsx` already calls the configured `NEXT_PUBLIC_PABU_API` endpoint for `POST /chat` and `POST /chat/image`. The standard `PabuFloater` remains a frontend UI layer. Project, character, world, and scene records are still mock data, so the Next.js application has no persistent application backend yet.

---

## Theme System

Theme is driven by a single CSS class (`dark`) toggled on `<html>` by `ThemeContext`. All colour tokens are CSS custom properties in `src/app/globals.css`.

> **Rule:** Never add a `:root {}` block inside page files. All theme values must live in `globals.css` only.

---

## State Management

| Store | Mechanism | Persisted |
| --- | --- | --- |
| Theme (dark/light) | React Context + `useState` | `localStorage` (`plotcore-theme`) |
| Sidebar (collapsed/mobile) | React Context + `useState` | Session only |
| PABU panel (open/closed) | React Context + `useState` | Session only |
| User session | `localStorage` (`pc_user`) | Yes |
| Project data | Mock data in `src/lib/mock-data.ts` | No (frontend only) |

---

## Pricing Architecture

All plan/pricing data is defined **once** in [`src/lib/plans.ts`](../src/lib/plans.ts):

```typescript
import { PLANS, FEATURED_PLAN } from "@/lib/plans";
```

Pages that consume pricing:

- `src/app/page.tsx` — Landing page pricing section
- `src/app/dashboard/settings/page.tsx` — Plan & Billing tab

**Do not hardcode any price strings anywhere else.**

---

## Key Configuration Files

### `next.config.ts`

```typescript
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "picsum.photos" }],
  },
};
```

### `backend/pabu-ai/pyrightconfig.json`

```json
{
  "pythonVersion": "3.11",
  "venvPath": ".",
  "venv": ".venv",
  "typeCheckingMode": "basic",
  "reportMissingImports": "warning"
}
```

---

## PlotCore AI Architecture Documentation · Updated July 2026
