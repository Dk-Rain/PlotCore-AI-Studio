# Features & Workflow — PlotCore AI

## The 7-Step Production Workflow

PlotCore AI guides creators through a structured pipeline:

```
1. Characters → 2. Voices → 3. Worlds → 4. Script → 5. Scenes → 6. Review → 7. Generate
```

Each page in the app corresponds to a step, and a `WorkflowProgress` object on each `Project` tracks which steps have been completed.

---

## Project Creation (`/projects/new`)

A 5-step wizard collects:

| Step | Fields |
|---|---|
| 1. Basics | Title, project type |
| 2. Genre | Genre selection |
| 3. Audience | Target age group |
| 4. Duration | Estimated runtime |
| 5. Review | Confirmation & create |

**Project types:** Short Animation, Cartoon, YouTube Story, Educational, Movie

**Genres:** Adventure, Fantasy, Sci-Fi, Comedy, Drama, Horror, Romance, Thriller

---

## Dashboard (`/dashboard`)

Central hub showing:
- Hero banner with welcome message and CTA buttons
- PlotCore Workflow — 7-step visual workflow strip
- My Projects — thumbnail grid of all projects
- Recent Projects — compact list of recently edited projects
- Quick Start panel (aside) — direct links to key workflow actions
- Project Overview donut chart (aside) — project status breakdown
- Storage Usage bar (aside)

> The PABU AI Director card was removed from the dashboard aside. PABU is now a **global floating assistant** accessible from every page via the bottom-right FAB button.

---

## Story Ideas (`/story-ideas`)

AI-powered creative generator:
- Enter a theme, genre, or concept prompt (optional)
- AI generates 3–5 complete story concepts
- Each concept includes: title, premise, character roster, hook, setting, estimated duration
- One-click "Use This Idea" starts a new project with the concept pre-filled

## PABU Live (global, opt-in)

PABU Live is a separate floating voice interaction mode. When enabled, it can:
- listen through the browser's Web Speech API and speak replies with browser speech synthesis;
- send conversation messages to the configured PABU engine (`NEXT_PUBLIC_PABU_API`);
- optionally request screen sharing and analyse a sampled screen frame every 10 seconds through `POST /chat/image`.

Screen sharing is browser-controlled and optional; declining it leaves voice conversation available. Speech recognition support is browser-dependent (Chromium-based browsers are the most reliable).

---

## Character Studio (`/characters`)

Creates richly-defined, AI-consistent characters.

### Character Fields
| Field | Purpose |
|---|---|
| Name | Identifier throughout production |
| Age | Visual style and voice matching |
| Gender | Appearance generation guidance |
| Personality | AI uses for dialogue and behaviour |
| Role | Hero, Villain, Supporting, Narrator, Teacher, Other |
| Appearance | Physical description for generation |
| Clothing | Outfit tracked across all scenes |
| Emotional Style | How the character expresses feelings |
| Special Abilities | Powers, skills, unique traits |
| Relationships | Connections to other characters |

### Story Memory Engine
Once created, the AI stores a **Consistency ID** (`CHAR-XXX`) and a visual fingerprint used to keep the character looking identical across every generated frame.

---

## Voice Studio (`/voices`)

Assigns unique, consistent voices to each character.

### Voice Input Methods
| Method | Description |
|---|---|
| AI Generated | Choose from 50+ voice models |
| Upload | WAV/MP3 file upload |
| Record | Record directly in browser |
| Clone | Clone from a 10-second sample |
| Transform | Modify an existing voice |

### Voice Transformations
Male → Female · Adult → Child · Young → Elderly · Heroic · Scary · Robotic

---

## World Builder (`/worlds`)

Manages all locations/environments used in the story.

### Environment Properties
| Property | Options |
|---|---|
| Type | Forest, School, Castle, City, Space Station, Ocean, Desert, Cave, … |
| Time of Day | Dawn, Day, Dusk, Night |
| Weather | Clear, Cloudy, Rain, Snow, Storm, Fog |
| Lighting | Natural, Artificial, Atmospheric |
| Camera Style | Wide Shot, Medium, Close-Up, Bird's Eye, Low Angle, Tracking |
| Mood | Peaceful, Tense, Mysterious, Joyful, Eerie, Epic |
| Background Sounds | Ambient soundscape description |

---

## Script Editor (`/script`)

Professional screenplay editor with AI assistance.

### Elements
- Scene headings (INT./EXT.)
- Action lines
- Dialogue
- Parentheticals
- Transitions (CUT TO, DISSOLVE, etc.)

### Story Structure Acts
1. **Beginning** — Introduce characters and world
2. **Conflict** — Central challenge emerges
3. **Climax** — Peak tension and decisive moment
4. **Resolution** — Outcome and emotional close

---

## Scene Builder (`/scenes`)

Plans every scene in granular detail.

### Per-Scene Fields
Characters · Dialogue · Actions · Camera angles · Expressions · Environment · SFX · Music · Duration

---

## Visual Storyboard (`/storyboard`)

Timeline-style view of all scenes as storyboard panels. Shows thumbnails, scene numbers, dialogue excerpts, and camera notes in sequence order.

---

## PABU AI Director — Global Floating Assistant

PABU now lives as a persistent floating button on every authenticated page.

| Element | Detail |
|---|---|
| **FAB** | Fixed bottom-right (64px circle, pulsing rings, PABU panda face) |
| **Click** | Opens 380px slide-up chat panel |
| **Route context** | Suggestions change per page (`/script` → script tips, `/render-queue` → queue tips, etc.) |
| **Capability pills** | Scenes · Characters · Script · Generate · Analytics |
| **Minimise** | Collapses to header bar only |
| **Real AI** | Connect `NEXT_PUBLIC_PABU_API=http://localhost:8000` to use the Python engine |

---

## PABU AI Director (`/ai-director`)

Automated quality-control review page before any rendering begins.

### Quality Score
A **0–100 score** computed from the percentage of checks that pass. Displayed as a donut chart with a per-category breakdown bar.

### Check Categories
| Category | What It Validates |
|---|---|
| Character Consistency | Appearance changes, outfit continuity across scenes |
| Voice Consistency | Voice profile used matches stored embedding |
| Lip Sync | Dialogue timing vs. animation frame timing |
| Background Coverage | All scenes have an assigned environment |
| Scene Transitions | Abrupt cuts, missing transition effects |
| Plot Coherence | Story logic, character knowledge continuity |

### Severity Levels
- 🔴 **Error** — Must resolve before generation can start
- 🟡 **Warning** — Recommended to fix for best quality
- 🟢 **Passed** — No issues detected

### Auto-Fix
One-click resolution available for: outfit continuity, voice re-application, lip sync recalibration, transition insertion.

---

## Production Pipeline (`/generate`)

Executes the full animation generation in 8 sequential stages:

1. Generate scene visuals (AI artwork)
2. Animate characters (motion synthesis)
3. Sync lip movements (phoneme → viseme)
4. Render voice tracks
5. Compose music & SFX (AI composition)
6. Apply camera movements
7. Create scene transitions
8. Final video assembly

### Quality Presets
| Preset | Resolution | Use Case |
|---|---|---|
| Preview | 720p | Quick draft review |
| Standard | 1080p Full HD | Standard publish |
| High | 2K | Premium content |
| Ultra | 4K Cinematic | Film-quality output |

---

## Render Queue (`/render-queue`)

Monitors all active and queued rendering jobs:
- Active render with real-time progress bar
- Job list: title, quality, status, estimated time
- Pause, cancel, and prioritise actions
- Storage usage bar with upgrade CTA

---

## Export Manager (`/export`)

Package and download completed productions.

### Export Formats
| Category | Formats |
|---|---|
| Video | MP4 (Universal), Vertical Shorts (9:16), YouTube, TikTok, Instagram Reels |
| Documents | Storyboard PDF, Full Voice Script |
| Project | Editable Source File (.plotcore) |

### Quality Presets
Standard 1080p, High 2K, Ultra 4K — with file size estimates per format.

---

## Share & Publish (`/share`)

Publish and distribute completed stories.

### Features
- Privacy control: Public / Team Only / Private
- Shareable link with one-click copy
- Direct publish to: YouTube, TikTok, Instagram Reels, Discord, Embed player, Private review
- QR code generation for the share link
- View count and download tracking

---

## Analytics Dashboard (`/analytics`)

Audience insights for published stories:
- Total views, downloads, shares across all projects
- Top performing projects ranking
- Platform distribution (YouTube, TikTok, direct link, etc.)
- Time-range filtering (7d, 30d, 90d, All time)

---

## Settings (`/dashboard/settings`)

Accessed via the ⚙ gear icon in the sidebar user panel.

### Tabs
| Tab | Contents |
|---|---|
| Profile | Name, email, avatar, bio |
| Appearance | Dark/light mode, colour preferences |
| Notifications | Email and in-app notification toggles |
| Security | Password change, 2FA, active sessions |
| Plan & Billing | Current plan features, upgrade options, all plan comparison |

> Pricing in the billing tab is pulled from `src/lib/plans.ts` — always in sync with the landing page.

---

*PlotCore AI · Features Documentation · Updated July 2026*
