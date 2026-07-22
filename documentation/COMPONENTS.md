# Component Library — PlotCore AI

## Layout Components

### `<AppShell />`
**File:** `src/components/layout/AppShell.tsx`

Top-level wrapper that decides whether to render the full app shell (sidebar + header + PABU floater) or render children directly (for public routes).

**Logic:**
```typescript
const PUBLIC_PATHS = ["/", "/auth"];
const isPublic = PUBLIC_PATHS.includes(pathname) || pathname.startsWith("/auth");
if (isPublic) return <>{children}</>;
```

Public routes (`/` and `/auth`) bypass the shell entirely. All other routes get:
- `PabuProvider` wrapping everything (provides PABU panel state)
- `<Sidebar />` on the left
- `<Header />` at the top
- `<MainContent />` wrapping the page content
- `<PabuFloater />` fixed bottom-right (global AI assistant)

---

### `<Sidebar />`
**File:** `src/components/layout/Sidebar.tsx`

Collapsible navigation sidebar with mobile drawer support.

**Props:** None (uses `useSidebar()` context)

**Features:**
- Collapsible on desktop: 240px expanded → 64px icon-only
- Mobile: hidden by default, slides in as overlay when `mobileOpen = true`
- Active route highlighting with per-item colour accent bar
- Section dividers: `STORY CREATION`, `PRODUCTION`, `DISTRIBUTE`
- Pro Plan upgrade banner (shown when expanded)
- User profile row with online status dot
- Gear icon (⚙) links to `/dashboard/settings`
- Sign out button

**Sidebar structure (updated):**
```
<aside class="sidebar">           overflow: visible — lets collapse pill overhang
  <div class="sb-inner">         overflow: hidden — clips nav content + carries bg
    Logo row
    <nav class="sb-nav">         overflow-y: auto — independently scrollable
      nav items...
    </nav>
    Pro banner
    Sign-out row
    User row
  </div>
  <button class="sb-collapse-btn">  ← outside sb-inner, always fully visible
</aside>
```

> This two-layer approach was introduced to fix the collapse button being clipped. The `<aside>` is `overflow: visible`; the inner `sb-inner` div carries the background, border, and `overflow: hidden`.

**Nav sections:**

| Section | Items |
|---|---|
| Top (no label) | Dashboard, Projects, Story Ideas |
| STORY CREATION | Characters, Voices, Worlds, Script, Scenes, Storyboard |
| PRODUCTION | PABU Director, Generate, Render Queue |
| DISTRIBUTE | Export, Share & Publish, Analytics |

---

### `<Header />`
**File:** `src/components/layout/Header.tsx`

Top header bar rendered on all app pages.

**Props:** None (uses context)

**Features:**
- Global search input with `⌘K` shortcut hint
- Dark/light mode toggle button
- Notification bell with unread count badge and dropdown
- Help button
- "New Project" primary CTA button
- Mobile hamburger button (triggers `setMobileOpen(true)`)

---

### `<MainContent />`
**File:** `src/components/layout/MainContent.tsx`

Responsive content wrapper that adjusts its left margin based on sidebar state. Uses `overflow-x: clip` to prevent horizontal scrollbars without clipping the sidebar collapse pill.

**Props:**
- `children: React.ReactNode`

---

### `<PabuFloater />`
**File:** `src/components/pabu/PabuFloater.tsx`

Global PABU AI Director floating assistant. Rendered inside `AppShell` on all authenticated pages.

**Features:**

| Feature | Detail |
|---|---|
| **FAB button** | Fixed `bottom: 28px, right: 28px` — 64px circle, purple/pink gradient, PABU panda face, pulsing ring animation, "AI" badge |
| **Chat panel** | 380px wide, slides up from bottom-right, `transform + opacity` animation |
| **Route awareness** | Reads `usePathname()` — shows page-specific suggestions per route |
| **Capability pills** | Scenes · Characters · Script · Generate · Analytics — click to fire a query |
| **Thinking indicator** | 3-dot bounce animation while PABU processes |
| **Minimise** | Collapses to header-only without closing |
| **Clear chat** | Resets conversation to greeting |
| **Bold markdown** | `**text**` in PABU responses renders as `<strong>` |
| **Mobile** | Full-width panel, backdrop overlay on `≤640px` |

**Context:** Uses `usePabu()` from `PabuContext`. FAB toggle calls `toggle()`. Panel close calls `setOpen(false)`.

`PabuFloater` is currently a frontend chat UI. The real-service integration is implemented by `PabuLive` below.

### `<PabuLive />`
**File:** `src/components/pabu/PabuLive.tsx`

Optional voice-first assistant rendered by `AppShell` when enabled through `PabuContext`.

| Feature | Detail |
|---|---|
| Voice input | Browser Web Speech API; availability depends on the browser |
| Voice output | Browser `SpeechSynthesis`, with a server TTS endpoint available separately |
| Chat | Sends `POST /chat` to `NEXT_PUBLIC_PABU_API` (defaults to `http://localhost:8000`) |
| Screen context | Optional `getDisplayMedia()` screen share; sends a JPEG frame to `POST /chat/image` every 10 seconds |
| Privacy | The browser requests screen-sharing permission. Closing Live stops tracks and clears its timer. |

The standard chat request shape used by PABU Live is:
```tsx
const res = await fetch(`${process.env.NEXT_PUBLIC_PABU_API}/chat`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ message: userText, context: { route: pathname } }),
});
const { reply } = await res.json();
```

---

## UI Components

**File:** `src/components/ui/index.tsx`

### `<Card />`

```tsx
<Card>Plain card</Card>
<Card className="p-6">Card with extra padding</Card>
```

Renders a `<div>` with `className="card"`. Use `.card-hover` for interactive hover lift.

---

### `<Badge />`

```tsx
<Badge variant="success">Completed</Badge>
<Badge variant="warning">In Progress</Badge>
<Badge variant="danger">Error</Badge>
<Badge variant="purple">Active</Badge>
<Badge variant="default">Neutral</Badge>
```

**Props:**

| Prop | Type | Default |
|---|---|---|
| `variant` | `"default" \| "success" \| "warning" \| "danger" \| "purple"` | `"default"` |
| `className` | `string` | — |

---

### `<Button />`

```tsx
<Button variant="primary">Save</Button>
<Button variant="outline" size="sm"><Plus size={14} /> Add</Button>
<Button variant="ghost">Cancel</Button>
```

**Props:**

| Prop | Type | Default |
|---|---|---|
| `variant` | `"primary" \| "secondary" \| "ghost" \| "outline"` | `"primary"` |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` |
| `className` | `string` | — |
| `...props` | `ButtonHTMLAttributes` | — |

---

### `<PageHeader />`

```tsx
<PageHeader
  title="Character Studio"
  subtitle="Create and manage your cast"
  actions={<Button>Add Character</Button>}
/>
```

---

## Project Components

### `<ProjectCard />`
**File:** `src/components/projects/ProjectCard.tsx`

Grid card for displaying a project. Shows thumbnail, title, type/genre badge, progress bar, scene count, duration, and last-updated time.

### `<ProjectListItem />`
**File:** `src/components/projects/ProjectCard.tsx`

Horizontal list row variant of the project card.

---

## Context Providers

### `ThemeProvider` + `useTheme()`
**File:** `src/context/ThemeContext.tsx`

```tsx
const { theme, toggleTheme } = useTheme();
// theme: "light" | "dark"
```

- Starts as `"light"` on server (avoids hydration mismatch)
- After mount, reads `localStorage.getItem("plotcore-theme")`
- Toggles the `dark` class on `<html>`
- Persists choice to `localStorage`

### `SidebarProvider` + `useSidebar()`
**File:** `src/context/SidebarContext.tsx`

```tsx
const { collapsed, setCollapsed, mobileOpen, setMobileOpen } = useSidebar();
```

- `collapsed` — desktop sidebar icon-only mode
- `mobileOpen` — mobile sidebar drawer visibility

### `PabuProvider` + `usePabu()` ← NEW
**File:** `src/context/PabuContext.tsx`

```tsx
const { open, setOpen, toggle } = usePabu();
```

- `open` — whether the PABU chat panel is visible
- `toggle()` — convenience function for the FAB click
- Scoped to `AppShell` — not available on public pages (`/`, `/auth`)

---

## Utility Functions

**File:** `src/lib/utils.ts`

### `cn(...classes)`
Merges Tailwind classes safely using `clsx` + `tailwind-merge`.

### `formatDuration(minutes: number)`
Converts minutes to human-readable duration (`"45 min"`, `"1h 30min"`, `"2h"`).

### `formatTimeAgo(date: Date)`
Converts a date to a relative time label (`"2m ago"`, `"2h ago"`, `"2d ago"`).

### `truncate(str: string, length: number)`
Truncates a string with ellipsis.

---

## Pricing Exports

**File:** `src/lib/plans.ts`

```ts
import { PLANS, FEATURED_PLAN } from "@/lib/plans";
```

See [ARCHITECTURE.md](./ARCHITECTURE.md#pricing-architecture) for full details.

---

## TypeScript Interfaces

**File:** `src/lib/types.ts`

| Interface | Description |
|---|---|
| `Project` | Full project object with metadata and workflow progress |
| `WorkflowProgress` | Boolean flags for each of the 7 workflow steps |
| `Character` | Character definition (appearance, personality, voice, relationships) |
| `Voice` | Voice assignment for a character |
| `VoiceTransform` | Union type of transform modes |
| `World` | Environment / location definition |
| `Scene` | Individual scene with dialogue, actions, camera, expressions |
| `NavItem` | Navigation item (used in sidebar type definitions) |
| `ProjectStatus` | `"completed" \| "in-progress" \| "planning" \| "archived"` |
| `ProjectType` | `"short-animation" \| "cartoon" \| "youtube-story" \| "educational" \| "movie"` |
| `Genre` | `"adventure" \| "comedy" \| "drama" \| ...` |

---

*PlotCore AI · Component Documentation · Updated July 2026*
