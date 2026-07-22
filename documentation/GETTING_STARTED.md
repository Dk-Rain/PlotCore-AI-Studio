# Getting Started — PlotCore AI

## Prerequisites

| Tool | Minimum Version |
|---|---|
| Node.js | 18.17+ |
| npm | 9+ |
| Python | 3.11+ (for AI engine only) |
| Git | Any recent version |

---

## Frontend Setup (Next.js)

### 1. Clone the repository

```bash
git clone https://github.com/your-org/plotcore-ai.git
cd plotcore-ai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env.local` file in the root directory:

```env
# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=PlotCore AI

# PABU AI Engine (optional — only needed if running backend/pabu-ai/api/server.py)
NEXT_PUBLIC_PABU_API=http://localhost:8000

# IBM Watson AI
IBM_WATSON_API_KEY=your_api_key_here
IBM_WATSON_SERVICE_URL=https://api.us-south.natural-language-understanding.watson.cloud.ibm.com

# Database (PostgreSQL)
DATABASE_URL=postgresql://user:password@localhost:5432/plotcore_ai

# Authentication (NextAuth)
NEXTAUTH_SECRET=your_secret_here
NEXTAUTH_URL=http://localhost:3000

# IBM Cloud Object Storage
IBM_COS_ENDPOINT=your_endpoint
IBM_COS_API_KEY=your_key
IBM_COS_BUCKET=plotcore-assets
```

> **MVP Note:** Environment variables are only needed for backend/AI integrations. The frontend MVP runs fully without them — project data is mocked in `src/lib/mock-data.ts`. PABU Live uses the Python engine when `NEXT_PUBLIC_PABU_API` is set (or its local default is reachable).

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## PABU AI Engine Setup (Python)

The Python engine is optional. The core frontend remains usable without it; PABU Live needs the engine for its real chat and image-analysis requests.

### 1. Create a virtual environment

```bash
cd backend/pabu-ai
python -m venv .venv
```

### 2. Activate the virtual environment

```bash
# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate
```

### 3. Install Python dependencies

```bash
pip install -r requirements.txt
```

> Fine-tuning dependencies (torch, transformers, peft) are commented out in `requirements.txt`. Uncomment them only when running `training/trainer.py`.

### 4. Configure environment

```bash
# Create backend/pabu-ai/.env if you want to load keys from a file.
# Open .env and fill in at least one LLM API key
```

Minimum required — pick ONE:
```env
# Option A: OpenAI (recommended)
PABU_CORE_LLM=openai
OPENAI_API_KEY=sk-...

# Option B: Anthropic Claude
PABU_CORE_LLM=anthropic
ANTHROPIC_API_KEY=sk-ant-...

# Option C: Local Ollama (free, offline)
USE_LOCAL_MODEL=true
LOCAL_MODEL_NAME=mistral
OLLAMA_BASE_URL=http://localhost:11434
```

### 5. Start the API server

```bash
uvicorn api.server:app --reload --port 8000
```

The PABU engine is now available at [http://localhost:8000](http://localhost:8000).

### 6. Connect the frontend

Add to your `.env.local`:
```env
NEXT_PUBLIC_PABU_API=http://localhost:8000
```

`PabuLive.tsx` uses this configuration automatically for its real chat and image-chat requests. The regular `PabuFloater` remains a frontend UI layer.
```typescript
const res = await fetch(`${process.env.NEXT_PUBLIC_PABU_API}/chat`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ message: userText, context: { route: pathname } }),
});
const { reply } = await res.json();
```

---

## Fine-Tuning PABU

To train PABU on your own creative director data:

```bash
cd backend/pabu-ai

# Step 1: Build training dataset from PlotCore project exports
python training/dataset_builder.py \
  --input /path/to/project-exports \
  --output training/data/pabu_v1.jsonl

# Step 2: Inspect the dataset
python training/trainer.py --build-only

# Step 3: Uncomment fine-tuning deps in requirements.txt, then:
pip install torch transformers peft datasets accelerate bitsandbytes

# Step 4: Run LoRA fine-tuning (requires GPU)
python training/trainer.py --epochs 3 --lr 2e-4

# Step 5: Use the trained adapter
# Set in .env:
USE_LOCAL_MODEL=true
LOCAL_ADAPTER_PATH=training/output/pabu-adapter
```

---

## Available Scripts

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start development server (Turbopack, port 3000) |
| `npm run build` | Build the production bundle |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |

### PABU Engine

| Command | Description |
|---|---|
| `uvicorn api.server:app --reload` | Start dev API server (port 8000) |
| `python pabu_engine.py --message "..."` | Test engine from CLI |
| `python training/dataset_builder.py` | Build training dataset |
| `python training/trainer.py` | Run fine-tuning |

---

## App Navigation

The app has two surface areas:

### Public (no sidebar, no PABU floater)
- `/` — Landing page with hero, features, pricing, FAQ
- `/auth` — Sign in / Sign up

### App (with sidebar + header + PABU floater)
All other routes render inside the `AppShell` layout.

---

## Sidebar Navigation Sections

| Section | Pages |
|---|---|
| (Top) | Dashboard, Projects, Story Ideas |
| Story Creation | Characters, Voices, Worlds, Script, Scenes, Storyboard |
| Production | PABU Director, Generate, Render Queue |
| Distribute | Export, Share & Publish, Analytics |

> **Settings** is accessed via the gear icon (⚙) in the user panel at the bottom of the sidebar, not from the nav list.

---

## Key Source Files

| File | Purpose |
|---|---|
| `src/lib/plans.ts` | **Edit here to update all prices app-wide** |
| `src/app/globals.css` | All CSS theme tokens and global classes |
| `src/components/layout/Sidebar.tsx` | Navigation items and sidebar layout |
| `src/components/pabu/PabuFloater.tsx` | PABU global AI assistant |
| `src/context/PabuContext.tsx` | PABU panel open/close state |
| `src/context/ThemeContext.tsx` | Dark/light mode toggle |
| `src/lib/mock-data.ts` | Demo projects, characters, scenes |
| `src/lib/types.ts` | All TypeScript interfaces |
| `backend/pabu-ai/pabu_engine.py` | PABU LLM orchestrator |
| `backend/pabu-ai/config.py` | All AI API keys (via .env) |
| `backend/pabu-ai/prompts/system_prompt.txt` | PABU's persona + director rules |

---

## Development Conventions

### Adding a New Page

1. Create `src/app/<route>/page.tsx`
2. Add `"use client";` at the top if using React hooks
3. Use CSS custom properties (`var(--bg)`, `var(--text)`, etc.) — never hardcode colours
4. Never add a `:root {}` block inside a page file — theme tokens live in `globals.css` only
5. Add the route to the sidebar in `src/components/layout/Sidebar.tsx`

### Adding a Price Change

Only edit `src/lib/plans.ts`. The change propagates automatically to:
- `/` — Landing page pricing cards
- `/dashboard/settings` — Plan & Billing tab

### Theme Rules

```tsx
// ✅ Correct
<div style={{ background: "var(--surface)", color: "var(--text)" }}>

// ❌ Wrong — breaks dark mode
<div style={{ background: "#ffffff", color: "#1f2328" }}>
```

---

## VS Code Extensions (Recommended)

- **Tailwind CSS IntelliSense** — Auto-complete for Tailwind classes
- **TypeScript** — Enhanced TypeScript support
- **ESLint** — Code quality
- **Prettier** — Code formatting
- **Python** (ms-python) — For `backend/pabu-ai/` development
- **Pylance / basedpyright** — Python type checking (uses `backend/pabu-ai/pyrightconfig.json`)

---

## Troubleshooting

### Port 3000 already in use
```bash
npm run dev -- -p 3001
```

### TypeScript errors
```bash
npx tsc --noEmit
```

### Module not found errors
```bash
Remove-Item -Recurse -Force .next    # PowerShell (also fixes Turbopack cache panics)
npm install
npm run dev
```

### Turbopack cache panic (`AppPageLoaderTree` error)
This happens when the Turbopack cache references a route that no longer exists.
```bash
Remove-Item -Recurse -Force .next
npm run dev
```

### Lucide icon not found
The project uses `lucide-react ^1.24.0`. Check availability:
```bash
node -e "const i = require('./node_modules/lucide-react'); console.log(i['IconName'] ? 'YES' : 'NO');"
```

### Pyright `reportMissingImports` on `dotenv`
Install `python-dotenv` in your venv:
```bash
cd backend/pabu-ai && pip install python-dotenv
```
Or if you don't have a venv yet, the `try/except ImportError` guard in `config.py` will silently skip `.env` loading — set environment variables directly in your shell instead.

### PABU chat not responding to real AI
Check that `NEXT_PUBLIC_PABU_API` is set in `.env.local` and that the Python server is running:
```bash
curl http://localhost:8000/status
# Should return: { "status": "ok", "pabu_core_llm": "openai", ... }
```

---

*PlotCore AI · Getting Started · Updated July 2026*
