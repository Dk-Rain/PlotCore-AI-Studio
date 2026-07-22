# Backend services

Server-side services for PlotCore Studio live here. Each service owns its own
runtime, dependencies, environment file, and documentation.

| Service | Path | Purpose | Default port |
| --- | --- | --- | --- |
| Pabu AI | `pabu-ai/` | FastAPI service for AI chat, voice, image analysis, and project review | 8000 |

The root `npm run dev` and `npm start` commands start PlotCore alongside Pabu.
Add future services as sibling folders, for example `backend/api/` or
`backend/render-worker/`, rather than placing backend code in the Next.js app.
