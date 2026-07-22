"""
PABU AI Engine — FastAPI Server  (v4.0)
==========================================
Next.js frontend calls this at NEXT_PUBLIC_PABU_API (default :8000).
Start with: uvicorn api.server:app --reload --port 8000

Multi-LLM Architecture:
  Every /chat request goes through Pabu's full orchestration pipeline:
    1. Pabu classifies the intent
    2. The best specialist (ChatGPT / Gemini / WatsonX) is dispatched
    3. Pabu synthesises the specialist's output in its own voice
    4. The user always receives a Pabu response — never raw specialist output

New in v4.0:
  - Per-session conversation memory (name, mood, key facts, topics)
  - /chat/stream — Server-Sent Events streaming so replies feel live
  - /conversation/reset and /conversation/context for session management
  - Mood-aware synthesis tone (frustrated / positive / neutral)
  - history is managed server-side per session — client still wins if it sends its own
"""

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

import json as _json
from typing import Any, Optional

from fastapi import FastAPI, HTTPException, UploadFile, File  # type: ignore
from fastapi.middleware.cors import CORSMiddleware              # type: ignore
from fastapi.responses import Response, StreamingResponse       # type: ignore
from pydantic import BaseModel                                  # type: ignore

import config
import pabu_engine
import voice_handler
import specialist_engines
from conversation_memory import MemoryStore

app = FastAPI(title="PABU AI Engine", version="4.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# One global memory store — shared across all requests in this process.
# Replace with Redis-backed store for multi-process / production deployments.
_memory = MemoryStore()


# ── Request / Response models ─────────────────────────────────────────────────

class ChatRequest(BaseModel):
    message:    str
    session_id: str = "default"
    context:    dict[str, Any] | None = None
    history:    list[dict] | None = None   # if provided, overrides server-side history


class CharacterGenerateRequest(BaseModel):
    prompt:     str
    role:       str = "auto"
    genre:      str = "auto"
    archetype:  str = "auto"
    session_id: str = "default"


class CharacterGenerateResponse(BaseModel):
    name:             str
    role:             str
    age:              str
    gender:           str
    personality:      str
    appearance:       str
    clothing:         str
    emotionalStyle:   str
    specialAbilities: str
    backstory:        str
    tags:             list[str]


class ChatResponse(BaseModel):
    reply:      str
    specialist: str
    intent:     str


class ReviewRequest(BaseModel):
    project_id: str
    context:    dict[str, Any] | None = None


class EngineInfo(BaseModel):
    enabled:    bool
    configured: bool
    model:      str
    role:       str


class StatusResponse(BaseModel):
    status:            str
    version:           str
    pabu_core_llm:     str
    local_model:       bool
    local_model_name:  str
    voice_stt:         bool
    voice_tts:         bool
    engines:           dict[str, Any]
    always_synthesise: bool
    expose_specialist: bool


class GreetingRequest(BaseModel):
    username:            str
    session_id:          str = "default"
    is_first_login:      bool = False
    active_projects:     int  = 0
    pending_reviews:     int  = 0
    render_queue_count:  int  = 0
    history:             list[dict] | None = None


class GreetingResponse(BaseModel):
    reply:      str
    specialist: str
    intent:     str


class SpeakRequest(BaseModel):
    text:     str
    voice_id: Optional[str] = None


class ConversationResetRequest(BaseModel):
    session_id: str = "default"


# ── Helpers ───────────────────────────────────────────────────────────────────

def _resolve_history(session_id: str, client_history: list[dict] | None) -> list[dict]:
    """
    History resolution: client-supplied history wins if provided.
    Otherwise use server-side session memory.
    """
    if client_history is not None:
        return client_history
    return _memory.get_history(session_id)


def _record_turn(session_id: str, username: str, user_msg: str, pabu_reply: str) -> None:
    """Record both sides of a turn into session memory."""
    _memory.ingest(session_id, "user",      user_msg,    username=username)
    _memory.ingest(session_id, "assistant", pabu_reply)


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/status", response_model=StatusResponse)
def get_status():
    """
    Returns the full engine status — which specialists are configured + enabled,
    which LLM powers Pabu Core, and feature flags.
    """
    return {
        "status":            "ok",
        "version":           "4.0.0",
        "pabu_core_llm":     config.PABU_CORE_LLM,
        "local_model":       config.USE_LOCAL_MODEL,
        "local_model_name":  config.LOCAL_MODEL_NAME if config.USE_LOCAL_MODEL else "n/a",
        "voice_stt":         bool(config.ASSEMBLYAI_API_KEY),
        "voice_tts":         bool(config.ELEVENLABS_API_KEY and config.ELEVENLABS_VOICE_ID),
        "engines":           specialist_engines.get_engine_status(),
        "always_synthesise": config.ALWAYS_SYNTHESISE,
        "expose_specialist": config.EXPOSE_SPECIALIST,
    }


@app.post("/chat", response_model=ChatResponse)
def chat_endpoint(req: ChatRequest):
    """
    Main chat endpoint. Routes through the full Pabu orchestration pipeline.
    Maintains per-session memory automatically.

    Context keys recognised:
      route          — current page URL
      project_id     — active project ID
      username       — logged-in user's name
      page_data      — snapshot of current page state (max 600 chars serialised)
      force_intent   — bypass router and force a specialist intent
      input_mode     — "voice" | "text"
      voice_response — true = strip markdown from reply (for TTS)
      idle_minutes   — minutes since last user activity
    """
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="message must not be empty")

    context  = req.context or {}
    username = context.get("username", "")
    history  = _resolve_history(req.session_id, req.history)

    # Pull memory context for this session
    mem_block = _memory.to_context_block(req.session_id)
    session   = _memory.get(req.session_id, username)
    mood      = session.mood

    result = pabu_engine.chat(
        user_message=req.message,
        context=context,
        history=history,
        memory_block=mem_block,
        mood=mood,
    )

    # Record this turn so the next message has updated memory
    _record_turn(req.session_id, username, req.message, result["reply"])

    return {
        "reply":      result["reply"],
        "specialist": result["specialist"] if config.EXPOSE_SPECIALIST else "pabu",
        "intent":     result["intent"]     if config.EXPOSE_SPECIALIST else "",
    }


@app.post("/chat/stream")
def chat_stream_endpoint(req: ChatRequest):
    """
    Streaming chat endpoint — returns a Server-Sent Events stream.
    Each SSE event carries a chunk of Pabu's reply as it's generated.
    Final event carries metadata: data: [DONE|specialist=...|intent=...]

    Frontend usage:
        const es = new EventSource('/chat/stream', { method: 'POST', body: ... })
        es.onmessage = (e) => { if (e.data.startsWith('[DONE')) return; append(e.data) }

    Note: Since EventSource doesn't support POST natively, use fetch() with ReadableStream.
    """
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="message must not be empty")

    context  = req.context or {}
    username = context.get("username", "")
    history  = _resolve_history(req.session_id, req.history)
    mem_block = _memory.to_context_block(req.session_id)
    session   = _memory.get(req.session_id, username)
    mood      = session.mood

    # Collect the full reply for memory recording after streaming
    collected: list[str] = []
    final_meta: list[str] = []

    def event_stream():
        for chunk in pabu_engine.chat_stream(
            user_message=req.message,
            context=context,
            history=history,
            memory_block=mem_block,
            mood=mood,
        ):
            if chunk.startswith("\n\n[DONE"):
                final_meta.append(chunk.strip())
                # Record turn now that we have the full reply
                full_reply = "".join(collected)
                _record_turn(req.session_id, username, req.message, full_reply)
                yield f"data: {chunk.strip()}\n\n"
            else:
                collected.append(chunk)
                # Escape newlines for SSE format
                safe = chunk.replace("\n", "\\n")
                yield f"data: {safe}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@app.post("/chat/image", response_model=ChatResponse)
async def chat_image_endpoint(
    message: str,
    image: UploadFile = File(...),
    session_id: str = "default",
    context_json: str = "",
):
    """
    Multimodal chat endpoint — accepts a user message + an image file.
    Automatically routes to Gemini for visual analysis, then Pabu synthesises.
    """
    image_bytes = await image.read()
    mime_type   = image.content_type or "image/jpeg"

    try:
        context = _json.loads(context_json) if context_json else {}
    except Exception:
        context = {}

    username  = context.get("username", "")
    history   = _resolve_history(session_id, None)
    mem_block = _memory.to_context_block(session_id)
    session   = _memory.get(session_id, username)

    result = pabu_engine.chat(
        user_message=message,
        context=context,
        history=history,
        image_bytes=image_bytes,
        image_mime=mime_type,
        memory_block=mem_block,
        mood=session.mood,
    )

    _record_turn(session_id, username, message, result["reply"])

    return {
        "reply":      result["reply"],
        "specialist": result["specialist"] if config.EXPOSE_SPECIALIST else "pabu",
        "intent":     result["intent"]     if config.EXPOSE_SPECIALIST else "",
    }


@app.post("/greeting", response_model=GreetingResponse)
def greeting_endpoint(req: GreetingRequest):
    """
    Generate Pabu's personalised voice greeting when a user enters the studio.
    Reply is optimised for text-to-speech (no markdown).
    """
    ctx = voice_handler.build_greeting_context(
        username=req.username,
        is_first_login=req.is_first_login,
        active_projects=req.active_projects,
        pending_reviews=req.pending_reviews,
        render_queue_count=req.render_queue_count,
    )

    # Seed memory with username from greeting
    _memory.get(req.session_id, req.username)

    time_label = ctx["time_of_day"]
    first_str  = " This is their first login." if req.is_first_login else ""
    prompt = (
        f"Good {time_label}, {req.username} just entered PlotCore Studio.{first_str} "
        f"They have {req.active_projects} active projects, {req.pending_reviews} pending "
        f"reviews, and {req.render_queue_count} items in the render queue. "
        "Deliver your personalised welcome greeting. Speak naturally — this will be read aloud."
    )

    history   = _resolve_history(req.session_id, req.history)
    mem_block = _memory.to_context_block(req.session_id)

    result = pabu_engine.chat(prompt, context=ctx, history=history, memory_block=mem_block)

    _record_turn(req.session_id, req.username, prompt, result["reply"])

    return {
        "reply":      result["reply"],
        "specialist": result["specialist"] if config.EXPOSE_SPECIALIST else "pabu",
        "intent":     result["intent"]     if config.EXPOSE_SPECIALIST else "",
    }


@app.post("/transcribe")
async def transcribe_endpoint(audio: UploadFile = File(...)):
    """
    Receive audio from the browser (WebM/OGG/WAV) and return a transcript.
    The transcript is sent back to /chat with context input_mode="voice".
    """
    audio_bytes = await audio.read()
    mime_type   = audio.content_type or "audio/webm"
    try:
        text = voice_handler.transcribe_audio(audio_bytes, mime_type)
    except ValueError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcription failed: {e}")
    return {"transcript": text}


@app.post("/speak")
def speak_endpoint(req: SpeakRequest):
    """
    Convert Pabu's reply text to MP3 audio via ElevenLabs.
    Returns raw audio/mpeg bytes so the browser can play them directly.
    Falls back to 503 so the frontend switches to browser SpeechSynthesis.
    """
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="text must not be empty")
    try:
        audio_bytes = voice_handler.synthesise_speech(req.text, req.voice_id)
    except ValueError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"TTS failed: {e}")
    return Response(content=audio_bytes, media_type="audio/mpeg")


@app.post("/conversation/reset")
def conversation_reset(req: ConversationResetRequest):
    """
    Clear the conversation memory for a session.
    Pabu will start fresh — no memory of prior messages.
    """
    _memory.reset(req.session_id)
    return {"status": "reset", "session_id": req.session_id}


@app.get("/conversation/context")
def conversation_context(session_id: str = "default"):
    """
    Return the current memory snapshot for a session.
    Useful for the frontend to display "what Pabu remembers".
    """
    return _memory.snapshot(session_id)


@app.post("/review")
def review_endpoint(req: ReviewRequest):
    """
    Full project review — asks Pabu to scan a project and return
    structured issues (errors, warnings, passed checks).
    """
    prompt = (
        f"Run a full Creative Director review on project '{req.project_id}'. "
        "Return a JSON array of checks, each with: id, title, status "
        "(error|warning|passed), description, fixable (bool)."
    )
    result = pabu_engine.chat(prompt, context=req.context)
    return {"raw": result["reply"], "project_id": req.project_id}


@app.post("/fix")
def fix_endpoint(issue_id: str, project_id: str):
    """Auto-fix a specific flagged issue."""
    prompt = (
        f"Auto-fix issue '{issue_id}' in project '{project_id}'. "
        "Describe exactly what was changed and confirm completion."
    )
    result = pabu_engine.chat(prompt, context={"project_id": project_id})
    return {"reply": result["reply"], "issue_id": issue_id}


@app.post("/character/generate", response_model=CharacterGenerateResponse)
def character_generate_endpoint(req: CharacterGenerateRequest):
    """
    Generate a fully structured animated character profile using Pabu AI.

    The endpoint forces Intent.STORY so the router dispatches to ChatGPT,
    which is best suited for character depth and narrative design.

    Returns a JSON object matching the CharacterGenerateResponse schema so
    the frontend can immediately render and persist the character.
    """
    role_hint      = "" if req.role.lower()      in ("auto", "")      else f" Role: {req.role}."
    genre_hint     = "" if req.genre.lower()     in ("auto-detect","auto","") else f" Genre: {req.genre}."
    archetype_hint = "" if req.archetype.lower() in ("auto", "")      else f" Archetype: {req.archetype}."

    structured_prompt = f"""You are Pabu, the AI Creative Director for PlotCore Studio.

Design a detailed animated character based on this description:
"{req.prompt}"{role_hint}{genre_hint}{archetype_hint}

Respond ONLY with a valid JSON object — no markdown fences, no extra text.
The JSON must have exactly these keys:
{{
  "name":             "Character's full name (1-3 words, original)",
  "role":             "hero | villain | supporting | narrator | anti-hero | mentor | other",
  "age":              "numeric age as string e.g. '17'",
  "gender":           "male | female | non-binary | other",
  "personality":      "2-3 sentence personality description",
  "appearance":       "2-3 sentence physical appearance description",
  "clothing":         "1-2 sentence clothing/costume description",
  "emotionalStyle":   "1-2 sentence description of how they express emotions",
  "specialAbilities": "1-2 sentence special skill or power, empty string if none",
  "backstory":        "2-3 sentence backstory / origin",
  "tags":             ["array", "of", "3-5", "descriptor", "tags"]
}}"""

    result = pabu_engine.chat(
        user_message=structured_prompt,
        context={"force_intent": "story", "route": "/characters"},
    )

    raw = result["reply"].strip()

    # Strip accidental markdown fences if the model adds them
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
        raw = raw.strip()

    try:
        data = _json.loads(raw)
    except Exception:
        # Fallback: extract JSON object from the raw string
        import re as _re
        match = _re.search(r"\{.*\}", raw, _re.DOTALL)
        if match:
            try:
                data = _json.loads(match.group())
            except Exception as exc:
                raise HTTPException(
                    status_code=502,
                    detail=f"Pabu returned unparseable JSON: {exc}. Raw: {raw[:300]}"
                )
        else:
            raise HTTPException(
                status_code=502,
                detail=f"Pabu did not return a JSON object. Raw: {raw[:300]}"
            )

    # Normalise + fill missing keys defensively
    return CharacterGenerateResponse(
        name             = str(data.get("name", "Character")),
        role             = str(data.get("role", req.role if req.role not in ("auto","") else "other")).lower(),
        age              = str(data.get("age",  "20")),
        gender           = str(data.get("gender", "other")).lower(),
        personality      = str(data.get("personality", "")),
        appearance       = str(data.get("appearance", "")),
        clothing         = str(data.get("clothing", "")),
        emotionalStyle   = str(data.get("emotionalStyle", "")),
        specialAbilities = str(data.get("specialAbilities", "")),
        backstory        = str(data.get("backstory", "")),
        tags             = [str(t) for t in data.get("tags", [])],
    )
