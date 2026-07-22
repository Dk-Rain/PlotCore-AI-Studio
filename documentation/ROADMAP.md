# Roadmap — PlotCore AI

## Current State: v0.1 — Frontend MVP + PABU Engine ✅

The v0.1 release is a complete, production-ready frontend demonstrating the full PlotCore AI workflow, with a Python LLM backend scaffolded and ready for API key connection.

### What's Shipped

| Feature | Status |
|---|---|
| Landing page with pricing, features, FAQ | ✅ |
| **Dual-panel commercial section** (hero-commercial + hero-liveaction) | ✅ |
| Auth (sign-in / sign-up) UI | ✅ |
| Dashboard with hero, workflow, project grid | ✅ |
| Projects library (grid + list view) | ✅ |
| 5-step new project wizard | ✅ |
| Project detail page | ✅ |
| Story Ideas AI generator UI | ✅ |
| Character Studio | ✅ |
| Voice Studio with transform options | ✅ |
| World Builder | ✅ |
| Script Editor | ✅ |
| Scene Builder | ✅ |
| Visual Storyboard | ✅ |
| PABU AI Director review page | ✅ |
| **PABU global floating assistant** (all authenticated pages) | ✅ |
| **PABU Live** — opt-in voice interaction and optional screen-context analysis | ✅ |
| Production pipeline / Generate | ✅ |
| Render Queue monitor | ✅ |
| Export Manager | ✅ |
| Share & Publish | ✅ |
| Analytics Dashboard | ✅ |
| Settings (Profile, Appearance, Billing, Security) | ✅ |
| Dark / Light theme system | ✅ |
| **System-ui font stack** (full canonical, cross-platform) | ✅ |
| Mobile-responsive sidebar layout | ✅ |
| **Sidebar collapse button** — fully visible via `sb-inner` wrapper | ✅ |
| **Desktop dashboard** — sticky aside, `≤1100px` breakpoint, `max-width: 1600px` | ✅ |
| Unified pricing via `src/lib/plans.ts` | ✅ |
| Production build verified with zero TypeScript errors | ✅ |
| **`backend/pabu-ai/`** — Python PABU backend (FastAPI + LLM routing) | ✅ |
| **Fine-tuning scaffold** — LoRA trainer + dataset builder | ✅ |
| **`backend/pabu-ai/pyrightconfig.json`** — Pyright config for the engine | ✅ |

---

## v0.2 — Backend Integration (Month 1–2)

**Goal:** Connect the frontend to real services — authentication, persistent data, and first AI features. Wire PABU's Python engine to the Next.js chat component.

| Feature | Priority | Service |
|---|---|---|
| **Connect PABU Python engine** — replace simulated chat with real LLM | 🔴 High | `backend/pabu-ai/api/server.py` → `NEXT_PUBLIC_PABU_API` |
| User authentication (sign-in / JWT) | 🔴 High | NextAuth + PostgreSQL |
| Project persistence (CRUD) | 🔴 High | PostgreSQL + Prisma |
| File uploads (images, audio) | 🔴 High | IBM Cloud Object Storage |
| IBM Watson TTS voice generation | 🔴 High | IBM Watson TTS |
| IBM Watson NLU script analysis | 🟡 Medium | IBM Watson NLU |
| Character AI image generation | 🟡 Medium | Stable Diffusion / DALL-E |
| Real-time notifications | 🟡 Medium | WebSockets |
| **PABU fine-tuning** on PlotCore project data | 🟡 Medium | `backend/pabu-ai/training/trainer.py` |

---

## v0.3 — Story Memory Engine (Month 2–3)

**Goal:** Implement the core consistency engine that differentiates PlotCore AI from all other tools.

| Feature | Description |
|---|---|
| Visual embedding storage | Store AI image embeddings per character |
| Cross-scene consistency check | Compare character appearance between scenes |
| Voice profile persistence | Store voice embeddings, enforce across all scenes |
| Wardrobe tracking | Outfit continuity log per scene per character |
| Relationship graph | Character interaction network (dynamic) |
| Real-time PABU scanning | Continuous background analysis during editing |

---

## v0.4 — Animation Generation (Month 3–5)

**Goal:** Produce actual animated video output end-to-end.

| Feature | Technology |
|---|---|
| Scene background generation | Stable Diffusion + ControlNet |
| Character animation | AnimateDiff / Kling AI |
| Lip sync | Wav2Lip / SadTalker |
| Voice rendering at scale | IBM Watson TTS + ElevenLabs |
| AI background music | Suno AI / MusicGen |
| Video assembly pipeline | FFmpeg on IBM Code Engine |
| Render progress WebSocket | `socket.io` or native WebSocket |

---

## v0.5 — Production Polish (Month 5–6)

| Feature | Description |
|---|---|
| In-browser video preview | HTML5 video player with scrubbing |
| Scene re-generation | Re-run a single scene without full pipeline |
| Style transfer | Apply consistent art style to all scenes in one pass |
| Subtitle generation | Auto-generate SRT/ASS from dialogue |
| Background sound library | 500+ curated ambient soundscapes |
| Collaboration invites | Share project edit access with team members |

---

## v1.0 — Public Launch

| Feature | Description |
|---|---|
| Subscription billing | Stripe integration, plan upgrades/downgrades |
| Team workspace | Multi-user projects with role permissions |
| Template library | 50+ story templates across genres |
| Character marketplace | Browse and purchase pre-built characters |
| YouTube / TikTok direct publish | OAuth-based platform publishing |
| Mobile app | React Native iOS + Android |
| Developer API | Public REST API with API key auth |

---

## Pricing at Launch

Prices are the single source of truth in `src/lib/plans.ts`. The table below reflects that file.

| Feature | Starter | Creator | Studio |
|---|---|---|---|
| Projects | 3 | Unlimited | Unlimited |
| Scenes per project | 10 | Unlimited | Unlimited |
| Export quality | 720p | 4K | 4K |
| AI Director | — | ✅ | ✅ Priority |
| Team seats | 1 | 1 | 5 |
| API access | — | — | ✅ |
| White-label export | — | — | ✅ |
| Monthly price | Free | $4/mo | $35/mo |
| Yearly price | Free | $30/yr | $120/yr |

---

## Long-term Vision (2026+)

- **Mobile App** — Full PlotCore AI on iOS and Android
- **Collaborative Studio** — Real-time multi-user editing (Figma-style)
- **PlotCore Marketplace** — Sell and license characters, templates, and voice packs
- **School Program** — Educational institution licensing with student dashboards
- **PlotCore API** — Let developers build on the platform
- **Live Streaming** — AI-animated live stream avatars
- **Interactive Stories** — Branching narrative viewer (choose-your-path format)

---

*PlotCore AI · Product Roadmap · Updated July 2026*
