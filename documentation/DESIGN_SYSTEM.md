# Design System — PlotCore AI

## Brand Identity

> **Implementation note (July 2026):** Components primarily consume these shared tokens, but older page code may contain local colour values. Treat `src/app/globals.css` as the source of truth for new or revised shared styling.

### Logo
- **Primary mark:** Panda figure (`/public/panda-logo.png`) in a dark rounded square
- **App logo:** `/public/plotcore-logo.png` — displayed in the sidebar header and PABU floater
- **Wordmark:** "PlotCore" bold + "AI" gradient purple-to-pink
- **Tagline:** "AI Storytelling Studio"

### Brand Values
- Creative but professional
- Accessible to all skill levels
- Innovative, not intimidating
- Warm but powerful

---

## Color System

All colors are defined as CSS custom properties in `src/app/globals.css`. **Never hardcode hex values in component or page files** — always use `var(--token)`.

### Core Tokens

| Token | Light | Dark | Usage |
|---|---|---|---|
| `--bg` | `#f5f4fc` | `#080612` | Page background |
| `--surface` | `#ffffff` | `#0f0c1d` | Cards, panels, inputs |
| `--surface2` | `#eeecf9` | `#17132b` | Hover states, nested surfaces |
| `--surface3` | `#e6e3f5` | `#1e1935` | Deeper nested surfaces |
| `--border` | `#dbd7f0` | `#231d3f` | Primary borders, dividers |
| `--border2` | `#c2bde6` | `#2e2754` | Stronger borders |
| `--text` | `#0e0826` | `#ede8ff` | Primary body text |
| `--text2` | `#251962` | `#c4b8f0` | Secondary heading text |
| `--muted` | `#52497e` | `#8a7ec0` | Secondary / placeholder text |
| `--muted2` | `#8279b0` | `#5e5490` | Tertiary text, labels |

### Brand Tokens

| Token | Value | Usage |
|---|---|---|
| `--brand` | `#6d28d9` (light) / `#7c3aed` (dark) | Primary brand purple |
| `--brand-mid` | `#7c3aed` / `#8b5cf6` | Button gradients, active states |
| `--brand-light` | `#8b5cf6` / `#a78bfa` | Gradient endpoints, tints |
| `--brand-glow` | `rgba(109,40,217,0.28)` | Glow shadows |
| `--brand-subtle` | `rgba(109,40,217,0.07)` | Tint backgrounds |
| `--accent` | `#7c3aed` | Interactive accent |
| `--accent-light` | `rgba(124,58,237,0.08)` | Accent tint backgrounds |

### Semantic Tokens

| Token | Value | Usage |
|---|---|---|
| `--success` | `#059669` / `#10b981` | Completed, passed, active |
| `--success-bg` | `rgba(5,150,105,0.1)` | Success state backgrounds |
| `--warning` | `#d97706` / `#f59e0b` | Warnings, planning state |
| `--warning-bg` | `rgba(217,119,6,0.1)` | Warning state backgrounds |
| `--danger` | `#dc2626` / `#f87171` | Errors, destructive actions |
| `--danger-bg` | `rgba(220,38,38,0.1)` | Danger state backgrounds |
| `--info` | `#2563eb` / `#60a5fa` | Informational states |

### Gradients

```css
/* Primary brand gradient */
background: linear-gradient(135deg, var(--brand), var(--brand-mid));

/* Text gradient (.gradient-text class) */
background: linear-gradient(135deg, var(--brand-mid) 0%, var(--brand-light) 50%, #ec4899 100%);
-webkit-background-clip: text;
-webkit-text-fill-color: transparent;

/* Brand gradient background (.brand-gradient) */
background: linear-gradient(135deg, var(--brand) 0%, var(--brand-mid) 60%, #ec4899 100%);

/* PABU FAB gradient */
background: linear-gradient(135deg, #3b0764, #7c3aed, #ec4899);
```

---

## Typography

### Font Stack (Updated)
```css
font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
             "Helvetica Neue", Arial, "Noto Sans", sans-serif,
             "Apple Color Emoji", "Segoe UI Emoji";
```

This is the full canonical system-ui stack:
- `system-ui` — W3C standard, resolves to OS UI font first
- `-apple-system` + `BlinkMacSystemFont` — Safari/macOS/iOS + Chrome/macOS (San Francisco)
- `"Segoe UI"` — Windows 10/11
- `Roboto` — Android + Chrome OS
- `"Helvetica Neue"` — older macOS fallback
- `Arial` — universal last-resort sans
- `"Noto Sans"` — Linux (Ubuntu, Fedora)
- Emoji stacks ensure cross-platform emoji rendering

All UI elements inherit via `font-family: inherit` — one declaration controls the entire app.

### Type Scale

| Role | Size | Weight | Line Height |
|---|---|---|---|
| Page title | 20px | 700 | 1.4 |
| Section header | 16px | 600 | 1.5 |
| Card title | 14–15px | 700 | 1.5 |
| Body | 14px | 400 | 1.6 |
| Caption / label | 12px | 400–500 | 1.5 |
| Micro | 11px | 500 | 1.5 |
| Nano | 10px | 500–700 | 1.4 |

---

## Spacing

Uses a 4px base unit system via CSS custom property spacing.

| Variable | Pixels | Common usage |
|---|---|---|
| `--r-xs` | 4px | Micro badges, small chips |
| `--r-sm` | 8px | Small buttons, tight cards |
| `--r-md` | 12px | Standard buttons, inputs |
| `--r-lg` | 16px | Cards |
| `--r-xl` | 24px | Large cards, hero sections |
| `--r-full` | 9999px | Pills, avatars |

---

## Sidebar Design Tokens

```
Width (expanded):  240px  (--sidebar-w)
Width (collapsed): 64px   (--sidebar-col)
Header height:     60px   (--header-h)

sb-inner bg:       var(--surface)
sb-inner border:   1px solid var(--border) (right side only)

Active item accent bar: 3px, var(--nav-accent), border-radius 0 999px 999px 0
Active item bg:    linear-gradient(90deg, var(--nav-accent-soft), transparent 72%)
Nav icon size:     30×30px, border-radius 10px, colour from var(--nav-accent)
```

---

## Layout Tokens

```
--sidebar-w:   240px   ← expanded sidebar width
--sidebar-col: 64px    ← collapsed icon-only width
--header-h:    60px    ← sticky header height

.page-content:
  padding: 20px 28px 56px   (desktop)
  padding: 20px 20px 48px   (≤1280px)
  padding: 16px 14px 40px   (≤768px)
  max-width: 1600px          (ultra-wide cap)
```

---

## Component Specifications

### Buttons (global CSS classes)

```
.btn-primary    →  gradient(135deg, var(--brand), var(--brand-mid)) · white text
.btn-outline    →  transparent · border: 1.5px var(--border2) · var(--text)
.btn-ghost      →  transparent · no border · var(--muted)
.btn-danger     →  var(--danger-bg) · var(--danger) border
.btn-gradient   →  gradient(135deg, var(--brand), var(--brand-mid)) · glow shadow
.btn-full       →  width: 100%
.btn-sm         →  6px 13px padding, 12px font
.btn-lg         →  13px 26px padding, 16px font
.btn-xl         →  16px 32px padding, 17px font
```

### Card (`.card`)

```
background:    var(--surface)
border:        1px solid var(--border)
border-radius: var(--r-lg)  [16px]
transition:    border-color 0.2s, box-shadow 0.2s, transform 0.2s
:hover         border-color: var(--border2)
```

### PABU FAB

```
width/height:  64px
border-radius: 50%
background:    linear-gradient(135deg, #3b0764, #7c3aed, #ec4899)
box-shadow:    0 8px 32px rgba(124,58,237,0.55)
z-index:       200
position:      fixed, bottom: 28px, right: 28px

Rings:  position absolute, inset: -4px and -10px
        animation: pabu-pulse 2.4s ease-out infinite (scale + fade)
Badge:  "AI", top-right, amber-to-red gradient, z-index 3
```

### PABU Chat Panel

```
width:          380px (max: calc(100vw - 24px))
border-radius:  20px
position:       fixed, bottom: 104px, right: 28px
z-index:        199
transition:     opacity + transform (scale from 0.96 → 1, translateY 18px → 0)
transform-origin: bottom right
```

---

## Commercial Section (Updated)

The landing page commercial section uses a **dual-panel banner** layout:

```
.commercial-dual-banner
  grid-template-columns: 1.5fr 1fr     (desktop ≥900px)
  grid-template-columns: 1fr           (mobile <900px, stacked)
  min-height: 560px

  Panel A (.commercial-dual-panel-main)
    - hero-commercial.jpg (object-fit: cover)
    - shade: gradient to top + gradient to right
    - content: PABU kicker + h2 headline + CTAs

  Panel B (.commercial-dual-panel-side)
    - hero-liveaction.jpg (object-fit: cover)
    - stronger shade for readability
    - content: LIVE-ACTION STUDIO kicker + h3 + CTA

Separator: 2px solid rgba(255,255,255,0.06) between panels
           switches to border-bottom on mobile stack
```

---

## Responsive Breakpoints

| Breakpoint | Width | Behaviour |
|---|---|---|
| Mobile | < 640px | Sidebar hidden, PABU panel full-width, compact header |
| Tablet | < 1024px | Sidebar slides in as overlay, hamburger menu |
| Wide Tablet | < 1100px | Dashboard 2-col collapses to 1-col |
| Desktop | ≥ 1025px | Sidebar always visible with collapse button |
| Wide | ≥ 1280px | Full padding restored |
| Ultra-wide | > 1600px | page-content capped at 1600px max-width |

---

## Dark Mode

The **default** theme on first load is **light**. `ThemeContext` reads `localStorage` after hydration and applies dark if saved. Users toggle via the header button.

The `.dark` class is placed on `<html>` — all CSS custom properties re-define automatically.

> Never set `color-scheme: dark` on a page or in a `:root {}` inside a component. Only `globals.css` controls the theme.

---

## Animation Guidelines

- Colour transitions: `transition: color 0.15s, background 0.15s`
- Layout changes (sidebar): `transition: width 0.28s ease, transform 0.28s ease`
- Card hover: `transition: transform 0.18s, box-shadow 0.18s` (use `.card-hover` class)
- PABU panel open: `transition: opacity 0.22s, transform 0.22s cubic-bezier(.34,1.56,.64,1)`
- PABU FAB hover: `transform: scale(1.1)` + heavier shadow
- PABU rings: `animation: pabu-pulse 2.4s ease-out infinite` (scale 1 → 1.55, opacity 1 → 0)
- Loading spinners: keyframe spin on a bordered circle
- Avoid heavy keyframe animations — keep the interface feeling instant

---

*PlotCore AI · Design System · Updated July 2026*
