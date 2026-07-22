# AI Features — PlotCore AI

## Overview

PlotCore AI integrates multiple layers of artificial intelligence to power every step of the animation production pipeline. The current build demonstrates the full UX and data structures with a simulated AI layer on the frontend, plus a real Python LLM backend (`backend/pabu-ai/`) ready for connection.

---

## 1. Story Memory Engine

### Purpose

Maintain complete character, world, and plot consistency throughout a production — ensuring Sarah always looks like Sarah from Scene 1 to Scene 30.

### How It Works

```text
Character Created
        │
        ▼
AI stores:
  - Visual fingerprint (image embedding)
  - Personality matrix (Big-5 model)
  - Voice profile (voice embedding)
  - Wardrobe record (outfit per scene)
  - Relationship graph (character connections)
        │
        ▼
Scene Generated
        │
        ▼
Story Memory Engine checks:
  - Does appearance match stored fingerprint?
  - Is the outfit consistent with prior scenes?
  - Does behaviour match personality profile?
  - Is the relationship dynamic correct?
        │
        ▼
Inconsistency detected → Flag for PABU AI Director review
```

### TypeScript Interface

```typescript
// From src/lib/types.ts
interface Character {
  id: string;
  consistencyId: string;       // e.g. "CHAR-001" — used to track across scenes
  name: string;
  appearance: string;          // Natural-language fingerprint
  clothing: string;            // Wardrobe description
  personality: string;         // Used by AI for dialogue and behaviour
  emotionalStyle: string;
  voiceId?: string;            // Links to a Voice record
}
```

---

## 2. Character Generation AI

### Inputs

Name · Age · Gender · Personality · Appearance · Clothing

### Process

1. NLP parsing of description text (IBM Watson NLU)
2. Art style vector generation for consistency
3. AI image synthesis (character portrait)
4. Consistency ID assignment (`CHAR-XXX`)

### Output

- Character portrait image stored in IBM Cloud Object Storage
- Consistency ID for cross-scene reference
- Style vector for scene insertion

---

## 3. Voice Intelligence

### Voice Types

**AI Generated:**

- 50+ unique voice models (via IBM Watson Text-to-Speech)
- Age-appropriate voice matching
- Genre and personality-matched tones

**Voice Transformation Engine:**

```text
Input Audio
    │
    ▼
Feature Extraction (pitch, formant, timbre)
    │
    ▼
Transform Model
    │
    ▼
Output Audio

Available transforms:
  - Gender (pitch + formant shift)
  - Age (vocal tract modelling)
  - Personality (heroic, scary, robotic)
```

**Voice Consistency:**
Each character's voice is stored as an embedding. All scenes reference the same embedding, ensuring a character always sounds identical regardless of which scene is being generated.

---

## 4. PABU AI Director

PABU = **P**lotCore **A**I **B**rand-**U**nified Director

### Global Floating Assistant (New)

PABU now lives as a **global floating button** (bottom-right of every authenticated page) rather than a static dashboard card.

| Component | File |
| --- | --- |
| Floater + chat panel | `src/components/pabu/PabuFloater.tsx` |
| Live voice + optional screen context | `src/components/pabu/PabuLive.tsx` |
| Open/close state | `src/context/PabuContext.tsx` |
| Provider mount | `src/components/layout/AppShell.tsx` |

**Behaviour:**

- 62px square FAB with scan-line rings and corner ticks (tech aesthetic)
- Click opens a 390px terminal-style chat panel (slides up from bottom-right)
- Route-aware: different quick-action suggestions per page
- Context block sent with every message: `{ route, project_id }`
- Capability pills for Scenes, Characters, Script, Generate, Analytics
- System status bar showing subsystem health
- Supports minimise (collapses to header only)
- Fully responsive: full-width on mobile with backdrop overlay

### Review Page (`/ai-director`)

```text
Project Data
     │
     ▼
PABU Analysis Engine
     │
     ├── Visual Consistency Checker
     │       └── Compare character appearances across scenes
     │
     ├── Voice Consistency Checker
     │       └── Validate voice embedding adherence per scene
     │
     ├── Lip Sync Analyser
     │       └── Check dialogue timing vs. frame timing
     │
     ├── Environment Validator
     │       └── Verify all scenes have an assigned world
     │
     ├── Transition Analyser
     │       └── Detect abrupt or missing scene transitions
     │
     └── Plot Coherence Engine
             └── Check story logic and character knowledge continuity
```

### Quality Score Calculation

```text
Score = (passedChecks / totalChecks) × 100
```

### Auto-Fix Matrix

| Issue | Auto-Fix |
| --- | --- |
| Outfit continuity | ✅ Inherit outfit from previous scene |
| Voice inconsistency | ✅ Re-apply stored voice profile |
| Lip sync drift | ✅ Recalibrate timing offsets |
| Missing environment | ❌ User must assign |
| Abrupt transition | ✅ Apply default crossfade |
| Plot inconsistency | ❌ User must review |

---

## 5. PABU AI Engine — Python Backend

**Location:** `backend/pabu-ai/`

A standalone Python 3.11 service that powers the real PABU AI Director.

### Engine Architecture

```text
PabuLive (Next.js; real API path)
       │  POST /chat
       ▼
FastAPI Server  (api/server.py  :8000)
       │
       ▼
pabu_engine.chat()
  ├── system_prompt.txt  (PABU persona + director rules)
  ├── context injection  (current route, active project)
  └── LLM routing
        ├── OpenAI GPT-4o       (default)
        ├── Anthropic Claude    (fallback / long-context)
        ├── Google Gemini       (multimodal image/video)
        └── Ollama (local)      (offline / fine-tuned model)
```

### API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/status` | Engine health + active model |
| `POST` | `/chat` | Send message, get PABU reply |
| `POST` | `/review` | Full project quality review |
| `POST` | `/fix` | Auto-fix a specific issue |

### Fine-Tuning PABU

```bash
cd backend/pabu-ai
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt

# Build training dataset from PlotCore project exports
python training/dataset_builder.py --output training/data/pabu_v1.jsonl

# Run LoRA fine-tuning (requires GPU)
python training/trainer.py --epochs 3 --lr 2e-4
```

Training uses **LoRA (Low-Rank Adaptation)** via HuggingFace `peft` — fits on a single consumer GPU. The adapter is saved to `training/output/pabu-adapter/` and loaded automatically when `USE_LOCAL_MODEL=true` in `.env`.

### Connected External APIs

| Service | Purpose |
| --- | --- |
| **OpenAI GPT-4o** | Primary LLM — dialogue, script, director notes |
| **Anthropic Claude** | Long-context story analysis (fallback) |
| **Google Gemini** | Multimodal — scene image + video analysis |
| **ElevenLabs** | AI voice generation + lip-sync scoring |
| **Stability AI** | Storyboard / character image generation |
| **Replicate** | AnimateDiff and other video generation models |
| **AssemblyAI** | Audio transcription for voice consistency |

---

## 6. Script Intelligence

### AI Writing Assistance

**Dialogue Generator:**

- Input: character, scene context, emotional beat
- Output: suggested dialogue lines matching the character's personality profile

**Scene Description AI:**

- Auto-generates visual scene descriptions from dialogue
- Suggests camera angles based on emotional context

**Plot Analyser:**

- Detects plot holes and missing story beats
- Verifies character motivation consistency across acts
- Flags continuity errors (character knowing something they shouldn't)

---

## 7. AI Story Idea Generator

### Generation Process

```text
User prompt (optional keyword, genre, or theme)
        │
        ▼
Genre + audience parameters
        │
        ▼
Story Concept Engine (IBM Watson + custom model)
        │
        ▼
Output per concept:
  - Title
  - Premise (2–3 sentences)
  - Character roster (names + one-line descriptions)
  - Setting description
  - Hook line
  - Estimated duration
```

One-click "Use This Idea" populates the new project wizard with the generated concept.

---

## 8. Production AI Pipeline

### Visual Generation

```text
Scene description
      │
      ▼
Environment AI (background generation using World settings)
      │
      ▼
Character Placement AI (pose + position from action description)
      │
      ▼
Lighting AI (applies World lighting settings)
      │
      ▼
Camera Effect AI (applies camera style from scene config)
      │
      ▼
Final scene frame
```

### Animation Engine

```text
Character action description
           │
           ▼
Motion Synthesis AI (AnimateDiff / Kling)
           │
           ▼
Lip Sync Module (phoneme → viseme mapping via Wav2Lip)
           │
           ▼
Expression AI (emotion-driven micro-expressions)
           │
           ▼
Animated character sequence
```

---

## 9. IBM Watson Integration

### Watson APIs Used

| API | Use in PlotCore AI |
| --- | --- |
| Watson Natural Language Understanding | Script analysis, character personality parsing, emotion detection |
| Watson Text to Speech | Character voice generation (50+ voices) |
| Watson Speech to Text | Voice recording transcription |
| Watson Visual Recognition | Character consistency validation across frames |
| Watson Tone Analyser | Emotion detection in dialogue lines |

### Integration Pattern (Next.js API Route)

```typescript
// src/app/api/script/analyse/route.ts
import NaturalLanguageUnderstandingV1 from "ibm-watson/natural-language-understanding/v1";
import { IamAuthenticator } from "ibm-watson/auth";

const nlu = new NaturalLanguageUnderstandingV1({
  version: "2022-04-07",
  authenticator: new IamAuthenticator({ apikey: process.env.IBM_WATSON_API_KEY! }),
  serviceUrl: process.env.IBM_WATSON_SERVICE_URL,
});

export async function POST(req: Request) {
  const { text } = await req.json();
  const result = await nlu.analyze({
    text,
    features: {
      entities:  { emotion: true, sentiment: true },
      sentiment: { document: true },
      emotion:   { document: true },
    },
  });
  return Response.json(result.result);
}
```

---

## PlotCore AI · AI Features Documentation · Updated July 2026
