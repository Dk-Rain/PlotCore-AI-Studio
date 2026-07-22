"""
PABU AI Engine — Specialist Engine Callers
============================================
These are raw, thin wrappers around each external AI API.
They are NEVER called directly by the user-facing code.
Only pabu_engine.py (the Pabu Orchestrator) calls them.

Each function receives a list of messages already shaped by the router,
calls the API, and returns the raw specialist output as a plain string.
Pabu then synthesises the result into its own voice before replying.

Engine responsibilities:
  - ChatGPT  → coding, scripts, dialogue, reasoning, research, software
  - Gemini   → images, video, documents, storyboards, visual analysis
  - WatsonX  → production, scheduling, analytics, enterprise, risk
  - Anthropic → kept as optional Pabu Core fallback
  - Ollama   → local / offline fallback
"""

from __future__ import annotations
from typing import Any
import config


# ── Helpers ──────────────────────────────────────────────────────────────────

def _messages_to_plain(messages: list[dict]) -> str:
    """Flatten a messages list into a plain string prompt."""
    return "\n".join(
        f"{m['role'].upper()}: {m['content']}" for m in messages
    )


# ── ChatGPT (OpenAI) ─────────────────────────────────────────────────────────

def call_chatgpt(messages: list[dict], temperature: float = 0.75, max_tokens: int = 1500) -> str:
    """
    Call OpenAI ChatGPT.

    Best used for:
      - Screenplay / dialogue writing
      - Story logic & character depth
      - Code generation (React, Python, Node.js, Unity, Unreal)
      - Deep reasoning & explanations
      - Research & business planning
      - Prompt engineering
    """
    if not config.OPENAI_ENABLED:
        return "[ChatGPT specialist is disabled — set OPENAI_ENABLED=true to activate]"
    if not config.OPENAI_API_KEY:
        return "[ChatGPT specialist has no API key — set OPENAI_API_KEY in .env]"
    try:
        from openai import OpenAI  # type: ignore
        client = OpenAI(api_key=config.OPENAI_API_KEY)
        response = client.chat.completions.create(
            model=config.OPENAI_MODEL,
            messages=messages,
            temperature=temperature,
            max_tokens=max_tokens,
        )
        return response.choices[0].message.content or ""
    except Exception as exc:
        return f"[ChatGPT error] {exc}"


# ── Google Gemini ─────────────────────────────────────────────────────────────

def call_gemini(
    messages: list[dict],
    image_bytes: bytes | None = None,
    image_mime: str = "image/jpeg",
) -> str:
    """
    Call Google Gemini.

    Best used for:
      - Image / storyboard / sketch understanding
      - Video scene analysis
      - Large PDF / document parsing
      - Visual reasoning & concept art generation
      - Google Search grounding
      - YouTube content understanding

    Pass image_bytes + image_mime when sending a visual asset.
    """
    if not config.GEMINI_ENABLED:
        return "[Gemini specialist is disabled — set GEMINI_ENABLED=true to activate]"
    if not config.GEMINI_API_KEY:
        return "[Gemini specialist has no API key — set GEMINI_API_KEY in .env]"
    try:
        import google.generativeai as genai  # type: ignore
        genai.configure(api_key=config.GEMINI_API_KEY)
        model = genai.GenerativeModel(config.GEMINI_MODEL)

        if image_bytes:
            import PIL.Image  # type: ignore
            import io
            img = PIL.Image.open(io.BytesIO(image_bytes))
            # Take the last user message as the text prompt
            text_prompt = next(
                (m["content"] for m in reversed(messages) if m["role"] == "user"),
                "Analyse this image."
            )
            response = model.generate_content([text_prompt, img])
        else:
            prompt = _messages_to_plain(messages)
            response = model.generate_content(prompt)

        return response.text
    except Exception as exc:
        return f"[Gemini error] {exc}"


# ── IBM watsonx.ai ────────────────────────────────────────────────────────────

def call_watsonx(messages: list[dict], max_tokens: int = 800) -> str:
    """
    Call IBM watsonx.ai (ibm-watson-machine-learning SDK).

    Best used for:
      - Production scheduling & timeline analysis
      - Studio resource allocation & budget estimation
      - Risk prediction & compliance checks
      - Business analytics & reporting
      - Structured document classification (RAG)
      - Enterprise workflow management
      - AI governance & audit trails

    Requires: WATSONX_API_KEY, WATSONX_PROJECT_ID, WATSONX_URL in .env
    """
    if not config.WATSONX_ENABLED:
        return "[WatsonX specialist is disabled — set WATSONX_ENABLED=true to activate]"
    if not config.WATSONX_API_KEY or not config.WATSONX_PROJECT_ID:
        return "[WatsonX specialist missing credentials — set WATSONX_API_KEY and WATSONX_PROJECT_ID in .env]"
    try:
        from ibm_watsonx_ai import APIClient, Credentials  # type: ignore
        from ibm_watsonx_ai.foundation_models import ModelInference  # type: ignore
        from ibm_watsonx_ai.metanames import GenTextParamsMetaNames as GenParams  # type: ignore

        credentials = Credentials(
            url=config.WATSONX_URL,
            api_key=config.WATSONX_API_KEY,
        )
        client = APIClient(credentials)

        # Flatten messages to a single prompt string
        prompt = _messages_to_plain(messages)

        model = ModelInference(
            model_id=config.WATSONX_MODEL,
            api_client=client,
            project_id=config.WATSONX_PROJECT_ID,
            params={
                GenParams.MAX_NEW_TOKENS: max_tokens,
                GenParams.TEMPERATURE: 0.5,   # WatsonX shines at lower temps (structured output)
                GenParams.REPETITION_PENALTY: 1.1,
            },
        )
        response = model.generate_text(prompt=prompt)
        return response
    except ImportError:
        return (
            "[WatsonX] ibm-watsonx-ai package not installed. "
            "Run: pip install ibm-watsonx-ai"
        )
    except Exception as exc:
        return f"[WatsonX error] {exc}"


# ── Anthropic Claude (Pabu Core fallback) ─────────────────────────────────────

def call_anthropic(messages: list[dict], max_tokens: int = 1024) -> str:
    """
    Call Anthropic Claude.
    Used as an alternative Pabu Core LLM (not a domain specialist).
    Set PABU_CORE_LLM=anthropic and ANTHROPIC_ENABLED=true to activate.
    """
    if not config.ANTHROPIC_ENABLED:
        return "[Anthropic is disabled — set ANTHROPIC_ENABLED=true to activate]"
    if not config.ANTHROPIC_API_KEY:
        return "[Anthropic has no API key — set ANTHROPIC_API_KEY in .env]"
    try:
        import anthropic  # type: ignore
        client = anthropic.Anthropic(api_key=config.ANTHROPIC_API_KEY)
        system = next(
            (m["content"] for m in messages if m["role"] == "system"),
            "You are Pabu, PlotCore AI Creative Director."
        )
        conv = [m for m in messages if m["role"] != "system"]
        resp = client.messages.create(
            model=config.ANTHROPIC_MODEL,
            max_tokens=max_tokens,
            system=system,
            messages=conv,
        )
        return resp.content[0].text
    except Exception as exc:
        return f"[Anthropic error] {exc}"


# ── Local Ollama ──────────────────────────────────────────────────────────────

def call_ollama(messages: list[dict]) -> str:
    """
    Call a local Ollama model.
    Activated when USE_LOCAL_MODEL=true in config.
    Used as a fully offline Pabu Core (no internet required).
    """
    try:
        import requests  # type: ignore
        payload = {
            "model": config.LOCAL_MODEL_NAME,
            "messages": messages,
            "stream": False,
        }
        resp = requests.post(
            f"{config.OLLAMA_BASE_URL}/api/chat",
            json=payload,
            timeout=120,
        )
        resp.raise_for_status()
        return resp.json()["message"]["content"]
    except Exception as exc:
        return f"[Ollama error] {exc}"


# ── Engine availability report ────────────────────────────────────────────────

def get_engine_status() -> dict[str, Any]:
    """
    Return a dict describing which specialist engines are configured and enabled.
    Used by the /status API endpoint.
    """
    return {
        "chatgpt": {
            "enabled": config.OPENAI_ENABLED,
            "configured": bool(config.OPENAI_API_KEY),
            "model": config.OPENAI_MODEL,
            "role": "Coding · Scripts · Reasoning · Dialogue · Research",
        },
        "gemini": {
            "enabled": config.GEMINI_ENABLED,
            "configured": bool(config.GEMINI_API_KEY),
            "model": config.GEMINI_MODEL,
            "role": "Images · Video · Documents · Visual Analysis · Storyboards",
        },
        "watsonx": {
            "enabled": config.WATSONX_ENABLED,
            "configured": bool(config.WATSONX_API_KEY and config.WATSONX_PROJECT_ID),
            "model": config.WATSONX_MODEL,
            "role": "Production · Scheduling · Analytics · Enterprise · Risk",
        },
        "anthropic": {
            "enabled": config.ANTHROPIC_ENABLED,
            "configured": bool(config.ANTHROPIC_API_KEY),
            "model": config.ANTHROPIC_MODEL,
            "role": "Pabu Core fallback only",
        },
        "local_ollama": {
            "enabled": config.USE_LOCAL_MODEL,
            "configured": True,  # always available if Ollama is running
            "model": config.LOCAL_MODEL_NAME,
            "role": "Offline Pabu Core fallback",
        },
    }
