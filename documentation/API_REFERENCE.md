# API Reference — PlotCore AI

> **Status:** Next.js API routes are planned for the backend integration phase (v0.2). The current MVP (v0.1) runs on the frontend with mock data.
> The **PABU AI Engine FastAPI server** (`backend/pabu-ai/api/server.py`) is available now at `:8000`.

---

## PABU AI Engine API (Python · :8000)

Base URL: `http://localhost:8000` (dev). A production URL must be supplied by the deployment; `https://pabu.plotcore.ai` is not configured by this repository.

### Implemented endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/status` | Engine configuration and enabled capabilities |
| POST | `/chat` | Session-aware text chat |
| POST | `/chat/stream` | Server-sent streaming chat response |
| POST | `/chat/image` | Multipart text + image chat (used for optional PABU Live screen context) |
| POST | `/greeting` | Personalised spoken greeting |
| POST | `/transcribe` | Multipart audio-to-text (requires AssemblyAI configuration) |
| POST | `/speak` | Text-to-MP3 (requires ElevenLabs configuration) |
| POST | `/conversation/reset` | Clear one session's in-memory conversation |
| GET | `/conversation/context` | Inspect one session's in-memory context |
| POST | `/review` | Creative Director review |
| POST | `/fix` | Auto-fix response for an issue |

### `GET /status`

Engine health check.

**Response:**
```json
{
  "status": "ok",
  "pabu_core_llm": "openai",
  "local_model": false,
  "local_model_name": "n/a"
}
```

---

### `POST /chat`

Send a message to PABU and get a reply.

**Request:**
```json
{
  "message": "Review my latest project for consistency issues",
  "context": {
    "route": "/dashboard",
    "project_id": "lost-kingdom",
    "page_data": {}
  },
  "history": [
    { "role": "user",      "content": "Hello PABU" },
    { "role": "assistant", "content": "Hey! I'm PABU..." }
  ]
}
```

**Response:**
```json
{
  "reply": "Looking at The Lost Kingdom... I found 3 issues...",
  "model": "gpt-4o"
}
```

---

### `POST /review`

Trigger a full project quality review.

**Request:**
```json
{
  "project_id": "lost-kingdom",
  "context": { "route": "/ai-director" }
}
```

**Response:**
```json
{
  "raw": "[ { \"id\": \"c1\", \"title\": \"Character Consistency\", ... } ]",
  "project_id": "lost-kingdom"
}
```

---

### `POST /fix`

Auto-fix a specific issue.

**Query params:** `issue_id`, `project_id`

```
POST /fix?issue_id=c2&project_id=lost-kingdom
```

**Response:**
```json
{
  "reply": "Auto-fix complete: voice timing normalised for David...",
  "issue_id": "c2"
}
```

---

## Next.js API Routes (Planned — v0.2)

Base URL: `http://localhost:3000/api` (dev) · `https://plotcore.ai/api` (prod)

All routes require a Bearer token:
```http
Authorization: Bearer <session-token>
```

---

### Projects

#### `GET /api/projects`
Returns all projects for the authenticated user.

**Response:**
```json
{
  "projects": [
    {
      "id": "proj_abc123",
      "title": "The Lost Kingdom",
      "type": "movie",
      "genre": "fantasy",
      "status": "in-progress",
      "scenes": 12,
      "duration": 8,
      "updatedAt": "2025-01-15T10:30:00Z",
      "createdAt": "2025-01-10T08:00:00Z",
      "progress": {
        "characters": true,
        "voices": true,
        "worlds": false,
        "script": false,
        "scenes": false,
        "review": false,
        "generate": false
      }
    }
  ]
}
```

#### `POST /api/projects`
Create a new project.

```json
{
  "title": "My New Story",
  "type": "short-animation",
  "genre": "adventure",
  "audience": "kids",
  "duration": "4-8"
}
```

#### `GET /api/projects/:id`
Get a single project with full detail.

#### `PUT /api/projects/:id`
Update project metadata.

#### `DELETE /api/projects/:id`
Delete a project and all associated assets.

---

### Characters

#### `GET /api/projects/:id/characters`
#### `POST /api/projects/:id/characters`

```json
{
  "name": "Sarah",
  "age": 14,
  "gender": "female",
  "personality": "Brave, curious, kind-hearted",
  "role": "hero",
  "appearance": "Long brown hair, bright green eyes",
  "clothing": "Red jacket, blue jeans, white sneakers",
  "emotionalStyle": "Expressive, passionate"
}
```

Response includes:
```json
{
  "id": "char_xyz789",
  "consistencyId": "CHAR-001",
  "imageUrl": "https://storage.plotcore.ai/characters/char_xyz789.png"
}
```

#### `PUT /api/projects/:id/characters/:charId`
#### `DELETE /api/projects/:id/characters/:charId`

---

### Voices

#### `POST /api/voices/generate`
```json
{
  "characterId": "char_xyz789",
  "voiceModel": "watson-allison",
  "pitch": 0,
  "speed": 1.0
}
```

#### `POST /api/voices/transform`
```json
{
  "characterId": "char_xyz789",
  "transform": "male-to-female"
}
```

**Valid transforms:** `male-to-female` · `adult-to-child` · `young-to-elderly` · `heroic` · `scary` · `robotic` · `none`

---

### Worlds

#### `GET /api/projects/:id/worlds`
#### `POST /api/projects/:id/worlds`

---

### Scenes

#### `GET /api/projects/:id/scenes`
#### `POST /api/projects/:id/scenes`
#### `PUT /api/projects/:id/scenes/:sceneId`
#### `DELETE /api/projects/:id/scenes/:sceneId`

---

### PABU AI Director (Next.js Routes)

#### `POST /api/ai-director/review`

```json
{ "projectId": "proj_abc123" }
```

**Response:**
```json
{
  "score": 82,
  "issues": [
    {
      "id": "issue_1",
      "category": "character-consistency",
      "severity": "warning",
      "message": "Sarah's outfit changes in Scene 8 without a story event",
      "scene": 8,
      "autoFix": true
    }
  ],
  "summary": { "passed": 12, "warnings": 3, "errors": 1 }
}
```

#### `POST /api/ai-director/fix`

```json
{ "issueId": "issue_1", "projectId": "proj_abc123" }
```

---

### Generation

#### `POST /api/generate`

```json
{
  "projectId": "proj_abc123",
  "quality": "1080p",
  "scenes": [1, 2, 3]
}
```

**Response:**
```json
{
  "jobId": "job_render_abc",
  "estimatedSeconds": 480,
  "status": "queued"
}
```

#### `GET /api/generate/:jobId`

```json
{
  "jobId": "job_render_abc",
  "status": "rendering",
  "progress": 42,
  "currentScene": 5,
  "totalScenes": 12,
  "estimatedSecondsRemaining": 280
}
```

**Status values:** `queued` · `rendering` · `completed` · `failed` · `cancelled`

---

### Export

#### `POST /api/export`

```json
{
  "projectId": "proj_abc123",
  "formats": ["mp4", "storyboard-pdf"],
  "quality": "1080p"
}
```

#### `GET /api/export/:jobId/download`
Download a completed export file.

---

### Plans & Billing

#### `GET /api/plans`
Returns all available plans (mirrors `src/lib/plans.ts`).

#### `POST /api/billing/subscribe`

```json
{ "planName": "Creator", "billing": "yearly" }
```

---

## Error Codes

| HTTP Status | Code | Meaning |
|---|---|---|
| 400 | `bad_request` | Invalid or missing parameters |
| 401 | `unauthorized` | Missing or expired token |
| 403 | `forbidden` | Insufficient plan permissions |
| 404 | `not_found` | Resource does not exist |
| 422 | `validation_error` | Input failed validation |
| 429 | `rate_limited` | Too many requests |
| 500 | `server_error` | Internal server error |

**Error response shape:**
```json
{
  "error": {
    "code": "not_found",
    "message": "Project proj_abc123 not found"
  }
}
```

---

*PlotCore AI · API Reference · Updated July 2026*
