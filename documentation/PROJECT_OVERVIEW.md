# Project Overview — PlotCore AI

## Concept

PlotCore AI is an **end-to-end AI animation production studio** designed to democratize animated storytelling. Creators — from beginners to professionals — can produce complete animated stories, films, and series from a single workspace without switching between multiple tools.

## Mission

> Enable anyone to tell their story through animation — regardless of technical skill, budget, or access to a production team.

## Problem Statement

The current AI animation landscape is fragmented:
- Writers use ChatGPT for scripts
- Artists use Midjourney/Flux for character art
- Producers use ElevenLabs for voices
- Animators use Runway/Kling for motion
- Editors use CapCut/Premiere for assembly

This fragmentation results in:
- **Inconsistency** — Characters look different in each tool
- **Inefficiency** — Context switching kills creative flow
- **Inaccessibility** — The full stack costs hundreds of dollars/month
- **Quality issues** — No unified review process

## Solution

PlotCore AI unifies the entire production pipeline into 7 guided steps:

```
Characters → Voices → Worlds → Script → Scenes → Review → Generate
```

Each step feeds into the next, with an AI-powered **Story Memory Engine** that ensures character consistency, voice consistency, and plot continuity throughout the entire production.

## Target Users

| Segment | Use Case |
|---|---|
| Content Creators | YouTube animated stories, TikTok shorts |
| Educators | Educational animations for students |
| Indie Filmmakers | Short animated films & series |
| Students | School projects, film competitions |
| Business | Explainer animations, training videos |
| Parents | Custom stories for children |

## Key Innovation: PABU AI Director

PABU is the PlotCore AI Brand-Unified Director — an automated quality review system that audits every project before rendering begins. It checks:

- Character appearance consistency across all scenes
- Voice profile adherence
- Lip sync timing
- Environment assignment completeness
- Scene transition smoothness
- Plot continuity

PABU presents a **Quality Score** (0–100) and categorises all findings as errors, warnings, or passes. Many issues can be auto-fixed with a single click.

The current interface also includes PABU Live: an opt-in browser voice assistant with optional screen sharing. It is a real Python-service integration, while the wider project-production records remain frontend mock data.

## Pricing (Single Source of Truth)

Pricing is defined once in `src/lib/plans.ts` and consumed by all pages (home landing, billing settings). **Do not hardcode prices anywhere else.**

| Plan | Monthly | Yearly | Key Features |
|---|---|---|---|
| Starter | Free | Free | 3 projects, 10 scenes/project, 720p export |
| Creator ⭐ | $4/mo | $30/yr | Unlimited projects & scenes, 4K, AI Director |
| Studio | $35/mo | $120/yr | Team workspace, API access, white-label export |

## IBM Challenge Alignment

PlotCore AI directly addresses the IBM Hackathon theme through:

1. **IBM Watson AI** integration for natural language story generation
2. **IBM Cloud** for scalable rendering infrastructure
3. **IBM AI Ethics** through transparent PABU review system
4. **Enterprise-ready** architecture for educational institutions

## MVP Scope (Hackathon Submission)

| # | Feature | Status |
|---|---|---|
| 1 | Character creation with consistency engine | ✅ |
| 2 | Story and scene planning interface | ✅ |
| 3 | Voice assignment and transformation | ✅ |
| 4 | PABU AI Director review system | ✅ |
| 5 | Complete UI/UX for all workflow steps | ✅ |
| 6 | Export and sharing options | ✅ |
| 7 | Analytics dashboard | ✅ |
| 8 | Dark / Light theme system | ✅ |
| 9 | Responsive mobile layout | ✅ |
| 10 | Unified pricing propagation | ✅ |

---

*Last updated: 2025 · PlotCore AI Documentation*
