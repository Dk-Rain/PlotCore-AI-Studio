# Deployment — PlotCore AI

## Development

```bash
# Frontend (Next.js)
npm run dev
# Starts on http://localhost:3000 using Turbopack

# PABU AI Engine (Python) — optional, separate terminal
cd backend/pabu-ai
source .venv/bin/activate     # Windows: .venv\Scripts\activate
uvicorn api.server:app --reload --port 8000
```

---

## Production Build (Frontend)

```bash
npm run build   # Compiles all routes, runs TypeScript, generates static pages
npm start       # Serves the production build
```

A successful build should complete with no TypeScript or lint errors. Route rendering is determined by the installed Next.js version and route implementation; do not treat a fixed route count or static/dynamic split as a deployment requirement.

---

## PABU AI Engine — Production

```bash
cd backend/pabu-ai
pip install -r requirements.txt
uvicorn api.server:app --host 0.0.0.0 --port 8000 --workers 2
```

For production, use Gunicorn with Uvicorn workers:
```bash
pip install gunicorn
gunicorn api.server:app -w 2 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000
```

Set `CORS_ORIGINS=https://plotcore.ai` in the `.env` file before deploying.

---

## Vercel Deployment (Frontend — Recommended)

### Option A — Vercel CLI

```bash
npm i -g vercel
vercel --prod
```

### Option B — GitHub Integration

1. Push repository to GitHub
2. Connect the repo at [vercel.com/new](https://vercel.com/new)
3. Vercel auto-detects Next.js — no configuration needed
4. Add environment variables under **Project Settings → Environment Variables**

### Required Environment Variables (Vercel)

```
NEXT_PUBLIC_APP_URL=https://plotcore.ai
NEXT_PUBLIC_PABU_API=https://<your-pabu-service-domain>
IBM_WATSON_API_KEY=
IBM_WATSON_SERVICE_URL=
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=https://plotcore.ai
IBM_COS_ENDPOINT=
IBM_COS_API_KEY=
IBM_COS_BUCKET=
```

---

## IBM Cloud Deployment

### IBM Code Engine (Frontend — Containerised)

```bash
# 1. Build the Docker image
docker build -t plotcore-ai .

# 2. Login and push to IBM Container Registry
ibmcloud cr login
ibmcloud cr namespace-add plotcore
docker tag plotcore-ai us.icr.io/plotcore/plotcore-ai:latest
docker push us.icr.io/plotcore/plotcore-ai:latest

# 3. Deploy to Code Engine
ibmcloud ce application create \
  --name plotcore-ai \
  --image us.icr.io/plotcore/plotcore-ai:latest \
  --port 3000 \
  --min-scale 1 \
  --max-scale 10
```

### IBM Code Engine (PABU Engine — Containerised)

```bash
# 1. Build the PABU engine image
docker build -t pabu-engine ./backend/pabu-ai

# 2. Push and deploy
docker tag pabu-engine us.icr.io/plotcore/pabu-engine:latest
docker push us.icr.io/plotcore/pabu-engine:latest

ibmcloud ce application create \
  --name pabu-engine \
  --image us.icr.io/plotcore/pabu-engine:latest \
  --port 8000 \
  --env PABU_CORE_LLM=openai \
  --env OPENAI_API_KEY=sk-... \
  --min-scale 1
```

### Frontend Dockerfile

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

> These Dockerfiles are deployment templates, not checked-in project files. Add `output: "standalone"` to `next.config.ts` before using the frontend template.

### PABU Engine Dockerfile

```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000
CMD ["uvicorn", "api.server:app", "--host", "0.0.0.0", "--port", "8000"]
```

---

## Full Environment Variables Reference

### Next.js (`.env.local`)

```env
# ── App ──────────────────────────────────────────
NEXT_PUBLIC_APP_URL=https://plotcore.ai
NEXT_PUBLIC_APP_NAME=PlotCore AI
NODE_ENV=production

# ── PABU AI Engine ────────────────────────────────
NEXT_PUBLIC_PABU_API=https://<your-pabu-service-domain>

# ── IBM Watson AI ─────────────────────────────────
IBM_WATSON_API_KEY=
IBM_WATSON_SERVICE_URL=

# ── Database ─────────────────────────────────────
DATABASE_URL=postgresql://user:pass@host:5432/plotcore

# ── Auth (NextAuth.js) ────────────────────────────
NEXTAUTH_SECRET=                  # openssl rand -base64 32
NEXTAUTH_URL=https://plotcore.ai

# ── IBM Cloud Object Storage ─────────────────────
IBM_COS_ENDPOINT=
IBM_COS_API_KEY=
IBM_COS_BUCKET=plotcore-assets
```

### PABU AI Engine (`backend/pabu-ai/.env`)

```env
# PABU core LLM: openai | anthropic | gemini | local
PABU_CORE_LLM=openai
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o

ANTHROPIC_API_KEY=sk-ant-...
GEMINI_API_KEY=AIza...

USE_LOCAL_MODEL=false
LOCAL_MODEL_NAME=mistral
OLLAMA_BASE_URL=http://localhost:11434

ELEVENLABS_API_KEY=
STABILITY_API_KEY=
REPLICATE_API_TOKEN=
ASSEMBLYAI_API_KEY=

PLOTCORE_API_URL=https://plotcore.ai/api
CORS_ORIGINS=https://plotcore.ai

PORT=8000
DEBUG=false
```

---

## Performance Checklist

- [ ] Enable Next.js image optimisation (`next/image` already used throughout)
- [ ] Configure CDN for `/public` static assets
- [ ] Set up PostgreSQL connection pooling (PgBouncer or Neon serverless)
- [ ] Enable Redis caching for AI endpoint responses
- [ ] Configure rate limiting on `/api/generate` and `/api/ai-director`
- [ ] Set `CORS_ORIGINS` in `backend/pabu-ai/.env` to production domain only
- [ ] Set up error monitoring (Sentry)
- [ ] Set up uptime monitoring (IBM Instana or Datadog)
- [ ] Enable gzip/brotli compression at CDN/proxy level
- [ ] Use Gunicorn + Uvicorn workers for the Python engine in production

---

## Branch / Environment Strategy

| Branch | Environment | Notes |
|---|---|---|
| `master` | Production (`plotcore.ai`) | Auto-deploys on push |
| `develop` | Staging (`staging.plotcore.ai`) | Preview builds |
| `feature/*` | Preview URL (Vercel) | Per-PR previews |

---

*PlotCore AI · Deployment Guide · Updated July 2026*
