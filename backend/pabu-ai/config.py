"""
PABU AI Engine — Configuration
================================
Secrets are loaded from environment variables / ai_engine/.env file.
Never commit real keys to version control.

Routing model:
  PABU is always the brain. The specialist engines (ChatGPT, Gemini, WatsonX)
  are called by Pabu's router based on the intent of the request.
  You can disable individual specialists here without breaking anything —
  Pabu will fall back to whichever engines are available.
"""

import os

try:
    from dotenv import load_dotenv  # type: ignore[import-untyped]
    load_dotenv()
except ImportError:
    pass  # set env vars directly in the process environment


# ── Pabu Core ────────────────────────────────────────────────────────────────
# The LLM that powers Pabu's own reasoning / synthesis / final answer.
# Options: "openai" | "anthropic" | "gemini" | "local"
# This is separate from the specialist engines — Pabu uses this model to
# *think*, then calls specialists for domain work, then synthesises the answer.
PABU_CORE_LLM: str = os.getenv("PABU_CORE_LLM", "openai")


# ── Specialist: ChatGPT (OpenAI) ─────────────────────────────────────────────
# Best at: deep reasoning, coding, scripts, dialogue, story logic, debugging
OPENAI_API_KEY:        str  = os.getenv("OPENAI_API_KEY", "")
OPENAI_MODEL:          str  = os.getenv("OPENAI_MODEL", "gpt-4o")
OPENAI_ENABLED:        bool = os.getenv("OPENAI_ENABLED", "true").lower() == "true"

# ── Specialist: Google Gemini ────────────────────────────────────────────────
# Best at: images, video, documents, visual reasoning, storyboard analysis
GEMINI_API_KEY:        str  = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL:          str  = os.getenv("GEMINI_MODEL", "gemini-1.5-pro")
GEMINI_ENABLED:        bool = os.getenv("GEMINI_ENABLED", "true").lower() == "true"

# ── Specialist: IBM watsonx.ai ───────────────────────────────────────────────
# Best at: production scheduling, risk, structured analytics, enterprise workflow
WATSONX_API_KEY:       str  = os.getenv("WATSONX_API_KEY", "")
WATSONX_PROJECT_ID:    str  = os.getenv("WATSONX_PROJECT_ID", "")
WATSONX_URL:           str  = os.getenv("WATSONX_URL", "https://us-south.ml.cloud.ibm.com")
WATSONX_MODEL:         str  = os.getenv("WATSONX_MODEL", "ibm/granite-13b-instruct-v2")
WATSONX_ENABLED:       bool = os.getenv("WATSONX_ENABLED", "true").lower() == "true"

# ── Legacy: Anthropic Claude (kept as Pabu Core fallback) ────────────────────
ANTHROPIC_API_KEY:     str  = os.getenv("ANTHROPIC_API_KEY", "")
ANTHROPIC_MODEL:       str  = os.getenv("ANTHROPIC_MODEL", "claude-3-5-sonnet-20241022")
ANTHROPIC_ENABLED:     bool = os.getenv("ANTHROPIC_ENABLED", "false").lower() == "true"

# ── Local model (Ollama / HuggingFace adapter) ───────────────────────────────
USE_LOCAL_MODEL:       bool = os.getenv("USE_LOCAL_MODEL", "false").lower() == "true"
LOCAL_MODEL_NAME:      str  = os.getenv("LOCAL_MODEL_NAME", "mistral")
LOCAL_ADAPTER_PATH:    str  = os.getenv("LOCAL_ADAPTER_PATH", "training/output/pabu-adapter")
OLLAMA_BASE_URL:       str  = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

# ── Router behaviour ─────────────────────────────────────────────────────────
# ALWAYS_SYNTHESISE: Pabu always re-writes the specialist's answer before
# returning it to the user (True = Pabu identity preserved at all times).
ALWAYS_SYNTHESISE:     bool = os.getenv("ALWAYS_SYNTHESISE", "true").lower() == "true"

# Log which specialist was chosen (appears in /chat response as "specialist" field)
EXPOSE_SPECIALIST:     bool = os.getenv("EXPOSE_SPECIALIST", "false").lower() == "true"

# ── Multimedia / creative APIs ───────────────────────────────────────────────
ELEVENLABS_API_KEY:    str  = os.getenv("ELEVENLABS_API_KEY", "")
ELEVENLABS_VOICE_ID:   str  = os.getenv("ELEVENLABS_VOICE_ID", "")
STABILITY_API_KEY:     str  = os.getenv("STABILITY_API_KEY", "")
REPLICATE_API_TOKEN:   str  = os.getenv("REPLICATE_API_TOKEN", "")
ASSEMBLYAI_API_KEY:    str  = os.getenv("ASSEMBLYAI_API_KEY", "")

# ── PlotCore backend ─────────────────────────────────────────────────────────
PLOTCORE_API_URL:      str  = os.getenv("PLOTCORE_API_URL", "http://localhost:3000/api")
PLOTCORE_API_SECRET:   str  = os.getenv("PLOTCORE_API_SECRET", "")

# ── Server ───────────────────────────────────────────────────────────────────
HOST:         str  = os.getenv("HOST", "0.0.0.0")
PORT:         int  = int(os.getenv("PORT", "8000"))
DEBUG:        bool = os.getenv("DEBUG", "false").lower() == "true"
CORS_ORIGINS: list[str] = os.getenv(
    "CORS_ORIGINS", "http://localhost:3000"
).split(",")

# ── Fine-tuning ──────────────────────────────────────────────────────────────
TRAINING_BASE_MODEL:   str   = os.getenv("TRAINING_BASE_MODEL", "mistralai/Mistral-7B-Instruct-v0.3")
TRAINING_EPOCHS:       int   = int(os.getenv("TRAINING_EPOCHS", "3"))
TRAINING_LR:           float = float(os.getenv("TRAINING_LR", "2e-4"))
TRAINING_BATCH_SIZE:   int   = int(os.getenv("TRAINING_BATCH_SIZE", "4"))
TRAINING_OUTPUT_DIR:   str   = os.getenv("TRAINING_OUTPUT_DIR", "training/output/pabu-adapter")
HF_TOKEN:              str   = os.getenv("HF_TOKEN", "")
