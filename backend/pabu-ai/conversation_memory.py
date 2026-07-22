"""
PABU Conversation Memory
=========================
Tracks per-session state so Pabu can hold a real, continuous conversation.
Memory is stored in-process (dict keyed by session_id).

Tracks:
  - username
  - active project(s)
  - mood signals (positive / neutral / frustrated)
  - key facts the user mentioned ("pitching to Netflix", "deadline is Friday")
  - last N message summaries for compact context injection
  - idle timing

Usage:
    from conversation_memory import MemoryStore

    store = MemoryStore()                          # one global instance in server.py
    mem   = store.get("session-abc")               # get or create session
    store.ingest("session-abc", "user", text)      # update after each turn
    block = store.to_context_block("session-abc")  # inject into Pabu's context
"""

from __future__ import annotations

import re
import time
from dataclasses import dataclass, field
from typing import Optional


# ── Mood detection ────────────────────────────────────────────────────────────

_FRUSTRATED_SIGNALS = {
    "ugh", "this is broken", "not working", "still wrong", "waste of time",
    "terrible", "awful", "useless", "why isn't", "nothing works",
    "i give up", "forget it", "this sucks", "wtf", "ridiculous",
    "for the third time", "again?", "how many times",
}

_POSITIVE_SIGNALS = {
    "love it", "perfect", "amazing", "that's great", "exactly what",
    "brilliant", "nailed it", "yes!", "this is it", "wonderful",
    "thank you so much", "you're the best", "great work", "finally",
    "this works", "got it", "awesome",
}


def _detect_mood(text: str) -> Optional[str]:
    low = text.lower()
    for sig in _FRUSTRATED_SIGNALS:
        if sig in low:
            return "frustrated"
    for sig in _POSITIVE_SIGNALS:
        if sig in low:
            return "positive"
    return None


# ── Key-fact extraction ────────────────────────────────────────────────────────

_FACT_PATTERNS = [
    # Deadlines
    (r"\bdeadline\b.{0,30}(monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d+\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|\d{1,2}/\d{1,2})",
     "deadline"),
    # Platforms / distributors
    (r"\b(netflix|disney\+|hbo|hulu|amazon prime|youtube|tiktok|instagram|vimeo|broadcast)\b",
     "platform"),
    # Project names (quoted or "called X" / "named X" / "project X")
    (r'(?:project\s+|called\s+|named\s+|our\s+show\s+is\s+)["\']?([A-Z][A-Za-z0-9 \-]+)["\']?',
     "project_name"),
    # Team/crew size
    (r"\b(\d+)\s+(?:people|team members|animators|writers|crew)\b",
     "team_size"),
    # Budget
    (r"\bbudget\b.{0,20}\$[\d,]+|\$[\d,]+.{0,10}\bbudget\b",
     "budget"),
]

_COMPILED_FACTS = [(re.compile(pat, re.IGNORECASE), label) for pat, label in _FACT_PATTERNS]


def _extract_facts(text: str) -> dict[str, str]:
    found: dict[str, str] = {}
    for pattern, label in _COMPILED_FACTS:
        m = pattern.search(text)
        if m:
            found[label] = m.group(0).strip()
    return found


# ── Session memory dataclass ──────────────────────────────────────────────────

@dataclass
class SessionMemory:
    session_id:   str
    username:     str                    = ""
    active_project: str                  = ""
    mood:         str                    = "neutral"   # positive | neutral | frustrated
    mood_history: list[str]              = field(default_factory=list)
    key_facts:    dict[str, str]         = field(default_factory=dict)
    topics:       list[str]              = field(default_factory=list)  # running topic labels
    message_count: int                   = 0
    last_activity: float                 = field(default_factory=time.time)
    created_at:   float                  = field(default_factory=time.time)
    # Compact rolling summary of the last few exchanges
    turn_summaries: list[str]            = field(default_factory=list)
    # Raw last-N messages for short-term context (kept small)
    recent_messages: list[dict]          = field(default_factory=list)

    MAX_SUMMARIES: int = field(default=8, init=False, repr=False)
    MAX_RECENT:    int = field(default=20, init=False, repr=False)

    def record_turn(self, role: str, content: str) -> None:
        """Update memory from a single message turn."""
        self.message_count += 1
        self.last_activity = time.time()

        # Update recent messages
        self.recent_messages.append({"role": role, "content": content})
        if len(self.recent_messages) > self.MAX_RECENT:
            self.recent_messages = self.recent_messages[-self.MAX_RECENT:]

        if role == "user":
            # Mood detection
            mood = _detect_mood(content)
            if mood:
                self.mood = mood
                self.mood_history.append(mood)

            # Key fact extraction
            facts = _extract_facts(content)
            self.key_facts.update(facts)

            # Extract username if not already set (e.g. "I'm Lawrence" / "my name is Lawrence")
            if not self.username:
                name_match = re.search(
                    r"(?:i(?:'m| am)|my name is|call me)\s+([A-Z][a-z]+)",
                    content, re.IGNORECASE
                )
                if name_match:
                    self.username = name_match.group(1)

    def idle_minutes(self) -> float:
        return (time.time() - self.last_activity) / 60.0

    def to_memory_block(self) -> str:
        """
        Return a compact [Memory] block to inject into Pabu's system context.
        Keeps the token count low while giving Pabu the most useful signals.
        """
        lines: list[str] = []

        if self.username:
            lines.append(f"User name: {self.username}")
        if self.active_project:
            lines.append(f"Active project: {self.active_project}")
        if self.mood != "neutral":
            lines.append(f"Current mood signal: {self.mood}")
        if self.key_facts:
            for k, v in list(self.key_facts.items())[-5:]:   # last 5 facts
                lines.append(f"Key fact [{k}]: {v}")
        if self.topics:
            lines.append(f"Topics discussed: {', '.join(self.topics[-4:])}")
        lines.append(f"Messages this session: {self.message_count}")
        idle = self.idle_minutes()
        if idle > 5:
            lines.append(f"User idle for: {idle:.0f} minutes")

        return "[Memory]\n" + "\n".join(lines) if lines else ""


# ── Global store ──────────────────────────────────────────────────────────────

class MemoryStore:
    """
    In-process session store.
    One MemoryStore instance is created in server.py and shared across requests.
    For production scale, replace the dict with Redis.
    """

    def __init__(self) -> None:
        self._sessions: dict[str, SessionMemory] = {}

    def get(self, session_id: str, username: str = "") -> SessionMemory:
        if session_id not in self._sessions:
            mem = SessionMemory(session_id=session_id)
            if username:
                mem.username = username
            self._sessions[session_id] = mem
        elif username and not self._sessions[session_id].username:
            self._sessions[session_id].username = username
        return self._sessions[session_id]

    def ingest(self, session_id: str, role: str, content: str, username: str = "") -> None:
        """Record one message turn into the session memory."""
        mem = self.get(session_id, username)
        mem.record_turn(role, content)

    def to_context_block(self, session_id: str) -> str:
        """Return the memory block string for injection into Pabu's context."""
        if session_id not in self._sessions:
            return ""
        return self._sessions[session_id].to_memory_block()

    def get_history(self, session_id: str) -> list[dict]:
        """Return the recent messages list for the session."""
        if session_id not in self._sessions:
            return []
        return list(self._sessions[session_id].recent_messages)

    def reset(self, session_id: str) -> None:
        """Clear a session (user explicitly resets the conversation)."""
        if session_id in self._sessions:
            del self._sessions[session_id]

    def snapshot(self, session_id: str) -> dict:
        """Return a JSON-serialisable snapshot of the session for the frontend."""
        if session_id not in self._sessions:
            return {}
        mem = self._sessions[session_id]
        return {
            "session_id":    mem.session_id,
            "username":      mem.username,
            "active_project": mem.active_project,
            "mood":          mem.mood,
            "key_facts":     mem.key_facts,
            "topics":        mem.topics,
            "message_count": mem.message_count,
            "idle_minutes":  round(mem.idle_minutes(), 1),
        }
