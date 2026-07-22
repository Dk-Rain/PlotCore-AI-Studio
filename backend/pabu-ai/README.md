# PABU AI Engine

PlotCore's backend AI engine that powers the PABU Creative Director.
Built in Python, designed to connect to external LLM APIs and fine-tune
on your own creative multimedia data.

---

## Architecture

```text
ai_engine/
├── pabu_engine.py          ← Core orchestrator (entry point)
├── pabu_router.py          ← Intent routing for specialist engines
├── specialist_engines.py   ← OpenAI, Gemini, watsonx, Anthropic, and Ollama adapters
├── conversation_memory.py  ← Per-session conversation memory
├── voice_handler.py        ← Optional transcription and text-to-speech adapters
├── config.py               ← API keys, model config, environment
├── prompts/
│   └── system_prompt.txt   ← PABU's persona & director instructions
├── training/
│   ├── trainer.py          ← Fine-tuning loop (LoRA / QLoRA)
│   ├── dataset_builder.py  ← Converts PlotCore project data → training samples
│   └── data/
│       └── *.jsonl         ← Included sample training datasets
├── tools/
│   └── __init__.py
├── api/
│   └── server.py           ← FastAPI server — Next.js calls this
└── requirements.txt        ← Python dependencies
```

---

## Quickstart

```bash
cd ai_engine
python -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\activate
pip install -r requirements.txt
# Create ai_engine/.env if you want to load keys from a file.
uvicorn api.server:app --reload --port 8000
```

---

## API Endpoints (served at :8000)

| Method | Path                 | Description                          |
|--------|----------------------|--------------------------------------|
| POST   | `/chat`              | Send a message, get PABU's reply     |
| POST   | `/chat/stream`       | Streaming chat (SSE)                 |
| POST   | `/chat/image`        | Text plus image analysis              |
| POST   | `/greeting`          | Personalised voice-friendly greeting  |
| POST   | `/transcribe`        | Audio-to-text (AssemblyAI required)   |
| POST   | `/speak`             | Text-to-MP3 (ElevenLabs required)     |
| POST   | `/conversation/reset`| Clear a session's memory              |
| GET    | `/conversation/context` | Inspect session memory             |
| POST   | `/review`            | Full project review (returns checks)  |
| POST   | `/fix`               | Auto-fix a specific issue             |
| GET    | `/status`            | Engine health + model info            |

### Example chat request

```json
POST /chat
{
  "message": "Review my latest project",
  "context": { "route": "/dashboard", "project_id": "lost-kingdom" }
}
```

---

## Connected External APIs

Configure in `.env` — only activate the ones you have keys for:

| Service             | Purpose                                         |
|---------------------|-------------------------------------------------|
| **OpenAI GPT-4o**   | Primary LLM for dialogue & script generation    |
| **Anthropic Claude**| Fallback / long-context story analysis          |
| **Google Gemini**   | Multimodal image/video scene analysis           |
| **ElevenLabs**      | AI voice generation & lip-sync scoring          |
| **Stability AI**    | Image generation for storyboards / characters   |
| **Replicate**       | Video generation models (AnimateDiff etc.)      |
| **AssemblyAI**      | Audio transcription for voice consistency check |

---

## Fine-tuning PABU on your own data

1. **Build a dataset** — run `trainer.py --build-only` to convert your
   PlotCore export data into training samples (JSONL format).
2. **Choose a base model** — default is `mistral-7b-instruct` via Ollama
   for local training; swap to any HuggingFace model in `config.py`.
3. **Run fine-tuning** — uses LoRA so it fits on a single GPU:

   ```bash
   python training/trainer.py --epochs 3 --lr 2e-4
   ```

4. **Export & serve** — the trained adapter is saved to
   `training/output/pabu-adapter/` and loaded automatically by
   `pabu_engine.py` when `USE_LOCAL_MODEL=true` in `.env`.

---

## Notes

- All training data stays **local** — nothing is sent to external APIs
  during fine-tuning unless you explicitly enable cloud training.
- `PabuLive` in the Next.js frontend calls `api/server.py` via the
  `NEXT_PUBLIC_PABU_API` environment variable. It uses `/chat` for voice
  conversation and `/chat/image` for optional screen context.
