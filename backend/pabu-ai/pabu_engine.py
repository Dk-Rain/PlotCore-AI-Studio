"""
PABU AI Engine — Orchestrator  (v4.0)
=======================================
Pabu is the brain and identity of PlotCore Studio.
ChatGPT, Gemini, and watsonx.ai are specialist engines that Pabu consults
when their domain expertise is needed.

Full flow for every request:
  ┌─────────────────────────────────────────────────────────────┐
  │  1. UNDERSTAND   — Pabu reads the message + memory + ctx    │
  │  2. CLASSIFY     — pabu_router classifies the intent        │
  │  3. DISPATCH     — call the best specialist (or skip)       │
  │  4. SYNTHESISE   — Pabu rewrites in her own voice/tone      │
  │  5. MEMORISE     — update session memory with this turn     │
  │  6. RETURN       — user only ever sees Pabu's response      │
  └─────────────────────────────────────────────────────────────┘

If all specialists are offline / unconfigured, Pabu Core handles the
request directly — the platform never goes silent.

Usage (CLI test):
    python pabu_engine.py --message "Review The Lost Kingdom"
    python pabu_engine.py --message "Write a Python function to merge scenes"
    python pabu_engine.py --message "What is my render queue status?"
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any, Generator

import config
import pabu_router
import specialist_engines


# ── System prompt ─────────────────────────────────────────────────────────────
_PROMPT_PATH = Path(__file__).parent / "prompts" / "system_prompt.txt"
SYSTEM_PROMPT: str = (
    _PROMPT_PATH.read_text(encoding="utf-8")
    if _PROMPT_PATH.exists()
    else "You are Pabu, the AI Creative Director for PlotCore Studio."
)


# ── Pabu Core LLM caller ──────────────────────────────────────────────────────

def _call_pabu_core(messages: list[dict]) -> str:
    """
    Call whichever LLM is configured as Pabu's own reasoning model.
    Priority: LOCAL > PABU_CORE_LLM setting > OpenAI fallback.
    """
    if config.USE_LOCAL_MODEL:
        return specialist_engines.call_ollama(messages)

    core = config.PABU_CORE_LLM.lower()
    if core == "anthropic":
        return specialist_engines.call_anthropic(messages)
    if core == "gemini":
        return specialist_engines.call_gemini(messages)
    return specialist_engines.call_chatgpt(messages)


def _call_pabu_core_streaming(messages: list[dict]) -> Generator[str, None, None]:
    """
    Stream tokens from Pabu Core (OpenAI only; falls back to full response for others).
    Yields text chunks as they arrive.
    """
    if config.USE_LOCAL_MODEL or config.PABU_CORE_LLM.lower() not in ("openai", ""):
        # Non-OpenAI cores don't support streaming here — yield full response as one chunk
        yield _call_pabu_core(messages)
        return

    if not config.OPENAI_API_KEY:
        yield _call_pabu_core(messages)
        return

    try:
        from openai import OpenAI  # type: ignore
        client = OpenAI(api_key=config.OPENAI_API_KEY)
        stream = client.chat.completions.create(
            model=config.OPENAI_MODEL,
            messages=messages,
            temperature=0.75,
            max_tokens=1500,
            stream=True,
        )
        for chunk in stream:
            delta = chunk.choices[0].delta.content
            if delta:
                yield delta
    except Exception as exc:
        yield f"[Stream error] {exc}"


# ── Build message list ────────────────────────────────────────────────────────

def _build_messages(
    user_message: str,
    system: str,
    history: list[dict],
) -> list[dict]:
    return [
        {"role": "system", "content": system},
        *history,
        {"role": "user", "content": user_message},
    ]


# ── Tone-aware synthesis prompt ───────────────────────────────────────────────

def _build_synthesis_prompt(
    user_message: str,
    specialist_label: str,
    specialist_output: str,
    mood: str = "neutral",
    voice_mode: bool = False,
) -> str:
    """
    Build a synthesis prompt tailored to the user's current mood and output mode.
    Pabu's tone adapts: warmer when user is frustrated, energetic when positive.
    """
    tone_note = ""
    if mood == "frustrated":
        tone_note = (
            "The user seems frustrated right now. "
            "Lead with empathy and a clear solution. "
            "Be direct, calm, and reassuring — not cheerful or upbeat."
        )
    elif mood == "positive":
        tone_note = (
            "The user is in a good, energetic mood. "
            "Match their energy — be warm, direct, and share in the momentum."
        )

    format_note = (
        "This reply will be read aloud by text-to-speech. "
        "Write in natural spoken language only — no markdown, no bullet points, "
        "no asterisks, no headers. Short flowing sentences."
        if voice_mode
        else
        "This reply will be displayed as text. "
        "Use markdown sparingly — bold the single most important action or finding. "
        "Short paragraphs. Lists only when 3+ parallel items genuinely benefit from it."
    )

    return f"""You are Pabu, the AI Creative Director for PlotCore Studio.
A specialist AI ({specialist_label}) just produced the following expert answer in response to a user request.

---
{specialist_output}
---

Now rewrite this as YOUR OWN response in Pabu's voice.

{tone_note}
{format_note}

Rules:
- You are Pabu. All insights are yours. Never credit ChatGPT, Gemini, or WatsonX.
- Be direct, confident, and warm. Not robotic. Not corporate.
- Remove any model disclaimers, hedging language, or AI caveats.
- Keep full technical accuracy — don't lose important detail.
- End with ONE specific next action or ONE focused question. Not both. Not neither.

Original user message: {user_message}
"""


def _synthesise(
    user_message: str,
    specialist_label: str,
    specialist_output: str,
    context: dict,
    history: list[dict],
    mood: str = "neutral",
) -> str:
    """Pabu rewrites the specialist's raw output in her own voice and tone."""
    voice_mode = bool(context.get("voice_response") or context.get("input_mode") == "voice")
    synth_prompt = _build_synthesis_prompt(
        user_message=user_message,
        specialist_label=specialist_label,
        specialist_output=specialist_output,
        mood=mood,
        voice_mode=voice_mode,
    )
    messages = _build_messages(synth_prompt, SYSTEM_PROMPT, history[-6:])  # keep last 3 turns
    return _call_pabu_core(messages)


# ── Build enriched system prompt with memory ─────────────────────────────────

def _build_system_with_context(context: dict, memory_block: str = "") -> str:
    """
    Append context block and memory block to the base system prompt.
    """
    ctx_lines: list[str] = []
    if context.get("route"):
        ctx_lines.append(f"Current page: {context['route']}")
    if context.get("project_id"):
        ctx_lines.append(f"Active project: {context['project_id']}")
    if context.get("username"):
        ctx_lines.append(f"User: {context['username']}")
    if context.get("page_data"):
        ctx_lines.append(f"Page data: {json.dumps(context['page_data'])[:600]}")
    if context.get("input_mode"):
        ctx_lines.append(f"Input mode: {context['input_mode']}")
    if context.get("voice_response"):
        ctx_lines.append("Output format: voice (plain text, no markdown)")
    if context.get("idle_minutes", 0) > 30:
        ctx_lines.append(f"User idle for {context['idle_minutes']:.0f} minutes — consider checking in.")

    system = SYSTEM_PROMPT
    if ctx_lines:
        system += "\n\n[Context]\n" + "\n".join(ctx_lines)
    if memory_block:
        system += "\n\n" + memory_block

    return system


# ── Main orchestration entry point ────────────────────────────────────────────

def chat(
    user_message: str,
    context: dict[str, Any] | None = None,
    history: list[dict] | None = None,
    image_bytes: bytes | None = None,
    image_mime: str = "image/jpeg",
    memory_block: str = "",
    mood: str = "neutral",
) -> dict[str, str]:
    """
    Primary entry point. Orchestrates the full Pabu pipeline.

    Args:
        user_message : The text from the user.
        context      : Dict with keys like 'route', 'project_id', 'page_data',
                       'force_intent', 'input_mode', 'voice_response', 'idle_minutes'.
        history      : Previous [{"role": "user"|"assistant", "content": "..."}] turns.
        image_bytes  : Raw bytes of an uploaded image/storyboard (triggers Gemini).
        image_mime   : MIME type of the image (default "image/jpeg").
        memory_block : Serialised [Memory] block from conversation_memory.
        mood         : Current session mood signal ("neutral"|"positive"|"frustrated").

    Returns:
        {
          "reply"      : str  — Pabu's final synthesised response
          "specialist" : str  — which engine was consulted ("pabu_core" if none)
          "intent"     : str  — classified intent label
        }
    """
    context = context or {}
    history = history or []

    # ── 1. UNDERSTAND: build enriched system ─────────────────────────────────
    system_with_ctx = _build_system_with_context(context, memory_block)

    # ── 2. CLASSIFY: determine intent ────────────────────────────────────────
    if image_bytes:
        intent = pabu_router.Intent.IMAGE
    else:
        intent = pabu_router.classify_intent(user_message, context)

    specialist_name = pabu_router.route(intent)
    intent_label    = pabu_router.describe_intent(intent)

    # ── 3. DISPATCH: call the specialist (or skip for GENERAL) ───────────────
    specialist_output: str | None = None

    if specialist_name == "pabu_core":
        # Pabu handles this directly — no specialist needed
        messages = _build_messages(user_message, system_with_ctx, history[-6:])
        reply = _call_pabu_core(messages)
        return {
            "reply":      reply,
            "specialist": "pabu_core",
            "intent":     intent_label,
        }

    # Build specialist messages
    specialist_messages = _build_messages(user_message, system_with_ctx, history[-6:])

    if specialist_name == "chatgpt":
        specialist_output = specialist_engines.call_chatgpt(specialist_messages)

    elif specialist_name == "gemini":
        specialist_output = specialist_engines.call_gemini(
            specialist_messages,
            image_bytes=image_bytes,
            image_mime=image_mime,
        )

    elif specialist_name == "watsonx":
        specialist_output = specialist_engines.call_watsonx(specialist_messages)

    # ── 4. SYNTHESISE: Pabu rewrites the specialist's answer in her voice ────
    if specialist_output and not specialist_output.startswith("["):
        # Good specialist output — synthesise it
        if config.ALWAYS_SYNTHESISE:
            reply = _synthesise(
                user_message=user_message,
                specialist_label=f"{specialist_name.upper()} / {intent_label}",
                specialist_output=specialist_output,
                context=context,
                history=history,
                mood=mood,
            )
        else:
            reply = specialist_output
    else:
        # Specialist failed / unavailable — Pabu handles directly
        messages = _build_messages(user_message, system_with_ctx, history[-6:])
        reply = _call_pabu_core(messages)
        specialist_name = "pabu_core (specialist unavailable)"

    # ── 5. RETURN ─────────────────────────────────────────────────────────────
    return {
        "reply":      reply,
        "specialist": specialist_name,
        "intent":     intent_label,
    }


def chat_stream(
    user_message: str,
    context: dict[str, Any] | None = None,
    history: list[dict] | None = None,
    memory_block: str = "",
    mood: str = "neutral",
) -> Generator[str, None, None]:
    """
    Streaming variant of chat(). Yields text chunks as they arrive from Pabu Core.
    Only the synthesis / direct-core step is streamed; specialist calls are awaited first.
    Image uploads are not supported in streaming mode — use chat() instead.

    Yields:
        str chunks of Pabu's reply, ending with a final chunk of the form:
        "\n\n[DONE|specialist=...|intent=...]"  (metadata sentinel)
    """
    context = context or {}
    history = history or []

    system_with_ctx = _build_system_with_context(context, memory_block)
    intent          = pabu_router.classify_intent(user_message, context)
    specialist_name = pabu_router.route(intent)
    intent_label    = pabu_router.describe_intent(intent)

    voice_mode = bool(context.get("voice_response") or context.get("input_mode") == "voice")

    if specialist_name == "pabu_core":
        messages = _build_messages(user_message, system_with_ctx, history[-6:])
        yield from _call_pabu_core_streaming(messages)
        yield f"\n\n[DONE|specialist=pabu_core|intent={intent_label}]"
        return

    # Call specialist (blocking), then stream synthesis
    specialist_messages = _build_messages(user_message, system_with_ctx, history[-6:])
    specialist_output: str = ""

    if specialist_name == "chatgpt":
        specialist_output = specialist_engines.call_chatgpt(specialist_messages)
    elif specialist_name == "gemini":
        specialist_output = specialist_engines.call_gemini(specialist_messages)
    elif specialist_name == "watsonx":
        specialist_output = specialist_engines.call_watsonx(specialist_messages)

    if specialist_output and not specialist_output.startswith("["):
        if config.ALWAYS_SYNTHESISE:
            synth_prompt = _build_synthesis_prompt(
                user_message=user_message,
                specialist_label=f"{specialist_name.upper()} / {intent_label}",
                specialist_output=specialist_output,
                mood=mood,
                voice_mode=voice_mode,
            )
            messages = _build_messages(synth_prompt, SYSTEM_PROMPT, history[-6:])
            yield from _call_pabu_core_streaming(messages)
        else:
            yield specialist_output
    else:
        messages = _build_messages(user_message, system_with_ctx, history[-6:])
        yield from _call_pabu_core_streaming(messages)
        specialist_name = "pabu_core (specialist unavailable)"

    yield f"\n\n[DONE|specialist={specialist_name}|intent={intent_label}]"


# ── CLI test ──────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="PABU Engine CLI")
    parser.add_argument("--message", type=str, default="Hello Pabu, what can you do?")
    parser.add_argument("--route",   type=str, default="/dashboard")
    parser.add_argument("--stream",  action="store_true", help="Use streaming output")
    parser.add_argument("--verbose", action="store_true", help="Show intent + specialist")
    args = parser.parse_args()

    print(f"\n{'─'*60}")
    print(f"  USER: {args.message}")
    print(f"{'─'*60}\n  PABU: ", end="", flush=True)

    if args.stream:
        full = ""
        for chunk in chat_stream(args.message, context={"route": args.route}):
            if chunk.startswith("\n\n[DONE"):
                if args.verbose:
                    print(f"\n{chunk.strip()}")
            else:
                print(chunk, end="", flush=True)
                full += chunk
        print()
    else:
        result = chat(args.message, context={"route": args.route})
        print(result["reply"])
        if args.verbose:
            print(f"\n  INTENT:     {result['intent']}")
            print(f"  SPECIALIST: {result['specialist']}")
    print()
