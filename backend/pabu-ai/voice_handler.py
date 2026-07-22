"""
PABU Voice Handler
===================
Handles speech-to-text (STT) transcription and text-to-speech (TTS) synthesis
for Pabu's voice interaction layer.

STT  — AssemblyAI (primary) with Web Speech API fallback on the frontend
TTS  — ElevenLabs (primary) with browser SpeechSynthesis fallback on the frontend

Usage:
    from voice_handler import transcribe_audio, synthesise_speech
"""

import io
import os
from pathlib import Path
from typing import Optional

import config


# ── Speech-to-Text ────────────────────────────────────────────────────────────

def transcribe_audio(audio_bytes: bytes, mime_type: str = "audio/webm") -> str:
    """
    Transcribe audio bytes to text using AssemblyAI.

    Args:
        audio_bytes: Raw audio data from the browser (webm/ogg/wav).
        mime_type:   MIME type reported by the browser.

    Returns:
        Transcribed text string, or empty string on failure.
    """
    if not config.ASSEMBLYAI_API_KEY:
        raise ValueError(
            "ASSEMBLYAI_API_KEY is not set. "
            "Add it to your .env file or use the browser Web Speech API fallback."
        )

    try:
        import assemblyai as aai  # type: ignore
        aai.settings.api_key = config.ASSEMBLYAI_API_KEY

        # Upload audio bytes
        transcriber = aai.Transcriber()
        transcript = transcriber.transcribe(
            aai.AudioData(audio_bytes, content_type=mime_type)
        )

        if transcript.status == aai.TranscriptStatus.error:
            raise RuntimeError(f"AssemblyAI error: {transcript.error}")

        return transcript.text or ""

    except ImportError:
        # Try fallback via REST API directly
        return _transcribe_assemblyai_rest(audio_bytes, mime_type)


def _transcribe_assemblyai_rest(audio_bytes: bytes, mime_type: str) -> str:
    """Direct REST fallback when the assemblyai SDK is not installed."""
    import requests  # type: ignore

    headers = {"authorization": config.ASSEMBLYAI_API_KEY}
    base_url = "https://api.assemblyai.com/v2"

    # 1. Upload
    upload_resp = requests.post(
        f"{base_url}/upload",
        headers={**headers, "content-type": mime_type},
        data=audio_bytes,
        timeout=60,
    )
    upload_resp.raise_for_status()
    audio_url = upload_resp.json()["upload_url"]

    # 2. Request transcription
    transcript_resp = requests.post(
        f"{base_url}/transcript",
        headers=headers,
        json={"audio_url": audio_url, "language_detection": True},
        timeout=30,
    )
    transcript_resp.raise_for_status()
    transcript_id = transcript_resp.json()["id"]

    # 3. Poll until done
    import time
    for _ in range(60):
        poll = requests.get(
            f"{base_url}/transcript/{transcript_id}",
            headers=headers,
            timeout=15,
        )
        poll.raise_for_status()
        data = poll.json()
        if data["status"] == "completed":
            return data.get("text") or ""
        if data["status"] == "error":
            raise RuntimeError(f"AssemblyAI transcription error: {data.get('error')}")
        time.sleep(2)

    raise TimeoutError("AssemblyAI transcription timed out after 120 seconds.")


# ── Text-to-Speech ────────────────────────────────────────────────────────────

def synthesise_speech(text: str, voice_id: Optional[str] = None) -> bytes:
    """
    Convert text to speech audio using ElevenLabs.

    Args:
        text:     The text for Pabu to speak.
        voice_id: ElevenLabs voice ID. Falls back to config.ELEVENLABS_VOICE_ID.

    Returns:
        MP3 audio bytes ready to stream to the browser.
    """
    vid = voice_id or config.ELEVENLABS_VOICE_ID
    if not config.ELEVENLABS_API_KEY or not vid:
        raise ValueError(
            "ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID must be set in .env. "
            "Use the browser SpeechSynthesis API as a free fallback."
        )

    # Try SDK first
    try:
        from elevenlabs import ElevenLabs  # type: ignore
        client = ElevenLabs(api_key=config.ELEVENLABS_API_KEY)
        audio_stream = client.text_to_speech.convert(
            text=text,
            voice_id=vid,
            model_id="eleven_turbo_v2",
            output_format="mp3_44100_128",
        )
        return b"".join(audio_stream)
    except ImportError:
        return _synthesise_elevenlabs_rest(text, vid)


def _synthesise_elevenlabs_rest(text: str, voice_id: str) -> bytes:
    """Direct REST fallback when the elevenlabs SDK is not installed."""
    import requests  # type: ignore

    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
    headers = {
        "xi-api-key": config.ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
    }
    body = {
        "text": text,
        "model_id": "eleven_turbo_v2",
        "voice_settings": {"stability": 0.5, "similarity_boost": 0.75},
    }
    resp = requests.post(url, headers=headers, json=body, timeout=30)
    resp.raise_for_status()
    return resp.content


# ── Greeting builder ──────────────────────────────────────────────────────────

def build_greeting_context(
    username: str,
    is_first_login: bool = False,
    active_projects: int = 0,
    pending_reviews: int = 0,
    render_queue_count: int = 0,
) -> dict:
    """
    Build the context dict for Pabu's personalised greeting message.
    Pass this as the `context` arg to pabu_engine.chat().
    """
    from datetime import datetime
    hour = datetime.now().hour
    if hour < 12:
        time_of_day = "morning"
    elif hour < 17:
        time_of_day = "afternoon"
    else:
        time_of_day = "evening"

    return {
        "is_greeting": True,
        "username": username,
        "is_first_login": is_first_login,
        "time_of_day": time_of_day,
        "active_projects": active_projects,
        "pending_reviews": pending_reviews,
        "render_queue_count": render_queue_count,
        "voice_response": True,   # greeting is always spoken
    }
