"""
PABU AI Engine — Intent Router
================================
The router is Pabu's decision-making layer.

Flow:
  1. Pabu receives the user message + context.
  2. classify_intent() reads the message and returns an Intent.
  3. route() maps the Intent to the best specialist engine.
  4. pabu_engine.py calls the specialist, then synthesises the answer.

Intent classification is keyword + heuristic based (fast, no API call needed).
For edge cases, it defaults to ChatGPT — the most general-purpose specialist.

Specialist assignment rules (mirrors your architecture document):
  - CODE / ENGINEERING    → ChatGPT
  - SCRIPT / STORY        → ChatGPT
  - RESEARCH / EXPLAIN    → ChatGPT
  - BUSINESS / PLANNING   → ChatGPT
  - IMAGE / VISUAL        → Gemini
  - VIDEO / STORYBOARD    → Gemini
  - DOCUMENT / PDF        → Gemini
  - PRODUCTION / SCHEDULE → WatsonX
  - ANALYTICS / BUDGET    → WatsonX
  - RISK / COMPLIANCE     → WatsonX
  - GENERAL / CREATIVE    → Pabu Core (no specialist needed)
"""

from __future__ import annotations
from enum import Enum
import re


# ── Intent Enum ───────────────────────────────────────────────────────────────

class Intent(str, Enum):
    # ChatGPT domain
    CODE          = "code"           # React, Python, Node, game engines
    SCRIPT        = "script"         # Screenplay, dialogue, scene writing
    STORY         = "story"          # Plot, narrative, character arcs
    RESEARCH      = "research"       # Explanations, tutorials, facts
    BUSINESS      = "business"       # Business plans, pitch decks, proposals

    # Gemini domain
    IMAGE         = "image"          # Concept art, visual analysis, image uploads
    VIDEO         = "video"          # Scene video, animation references
    STORYBOARD    = "storyboard"     # Storyboard review, sketch analysis
    DOCUMENT      = "document"       # PDF, large doc analysis

    # WatsonX domain
    PRODUCTION    = "production"     # Scheduling, pipeline, render queue
    ANALYTICS     = "analytics"      # Metrics, KPIs, audience data
    BUDGET        = "budget"         # Cost, resource, allocation
    RISK          = "risk"           # Risk prediction, compliance, audit

    # Pabu Core (no specialist call needed)
    GENERAL       = "general"        # Greetings, creative direction, general chat


# ── Keyword maps ──────────────────────────────────────────────────────────────

_CODE_KEYWORDS = {
    "code", "coding", "program", "programming", "function", "component",
    "react", "python", "javascript", "typescript", "node", "nodejs",
    "flutter", "swift", "kotlin", "unity", "unreal", "api", "endpoint",
    "debug", "fix bug", "error", "exception", "syntax", "class", "method",
    "algorithm", "architecture", "database", "sql", "query", "deploy",
    "docker", "github", "git", "framework", "library", "install", "package",
    "npm", "pip", "import", "export", "build", "compile",
}

_SCRIPT_KEYWORDS = {
    "script", "screenplay", "dialogue", "scene", "act", "rewrite",
    "narration", "voiceover", "monologue", "conversation", "line",
    "character says", "draft", "story outline", "plot outline",
    "episode", "pilot", "script doctor", "beat sheet",
}

_STORY_KEYWORDS = {
    "story", "plot", "narrative", "character arc", "storyline",
    "twist", "conflict", "theme", "backstory", "motivation",
    "worldbuilding", "lore", "genre", "subplot", "climax",
    "resolution", "protagonist", "antagonist", "hero journey",
}

_RESEARCH_KEYWORDS = {
    "explain", "what is", "how does", "describe", "tell me about",
    "research", "find out", "tutorial", "guide", "learn", "understand",
    "definition", "meaning", "example", "history", "overview",
    "compare", "difference", "pros and cons",
}

_BUSINESS_KEYWORDS = {
    "business plan", "pitch deck", "strategy", "market", "revenue",
    "monetise", "monetize", "funding", "investor", "startup",
    "go to market", "roadmap", "kpi", "okr", "goal setting",
    "partnership", "contract", "pricing strategy", "brand",
}

_IMAGE_KEYWORDS = {
    "image", "photo", "picture", "artwork", "concept art",
    "illustration", "sketch", "character design", "visual",
    "look and feel", "style", "colour palette", "color palette",
    "mood board", "reference", "thumbnail", "poster", "portrait",
}

_VIDEO_KEYWORDS = {
    "video", "movie", "film", "footage", "clip", "animation",
    "scene analysis", "watch", "frame", "motion", "render",
    "cinematography", "camera", "angle", "shot",
}

_STORYBOARD_KEYWORDS = {
    "storyboard", "panel", "frame layout", "shot list",
    "visual script", "sketch", "board", "sequence",
}

_DOCUMENT_KEYWORDS = {
    "pdf", "document", "file", "upload", "read this", "analyse this",
    "summarise", "summarize", "extract", "parse", "spreadsheet",
    "report", "transcript", "contract document",
}

_PRODUCTION_KEYWORDS = {
    "production", "schedule", "timeline", "deadline", "milestone",
    "pipeline", "workflow", "render queue", "team", "crew",
    "task", "sprint", "project management", "delivery",
    "assignment", "resource", "capacity", "dependency",
}

_ANALYTICS_KEYWORDS = {
    "analytics", "metric", "data", "insight", "performance",
    "views", "audience", "engagement", "retention", "ctr",
    "conversion", "report", "trend", "dashboard", "statistics",
    "kpi", "growth", "benchmark",
}

_BUDGET_KEYWORDS = {
    "budget", "cost", "price", "expense", "spend", "funding",
    "estimate", "quote", "invoice", "allocation", "resource cost",
    "roi", "return on investment", "profitability",
}

_RISK_KEYWORDS = {
    "risk", "compliance", "audit", "security", "vulnerability",
    "threat", "mitigation", "governance", "regulation", "policy",
    "legal", "liability", "backup", "disaster recovery",
}


# ── Classifier ────────────────────────────────────────────────────────────────

def classify_intent(message: str, context: dict | None = None) -> Intent:
    """
    Classify the user's message into one of the Intent categories.

    Priority order (most specific first):
      1. Context-provided intent override (context["force_intent"])
      2. Storyboard (before image — more specific)
      3. Code / engineering keywords
      4. Script writing keywords
      5. Story / narrative keywords
      6. Image / visual keywords
      7. Video keywords
      8. Document / file keywords
      9. Production / schedule keywords
     10. Analytics keywords
     11. Budget keywords
     12. Risk / compliance keywords
     13. Research / explanation keywords
     14. Business keywords
     15. General (fallback)
    """
    context = context or {}

    # Allow the caller to force an intent (useful for page-level context)
    if forced := context.get("force_intent"):
        try:
            return Intent(forced)
        except ValueError:
            pass

    # Normalise
    text = message.lower()
    words = set(re.findall(r"[\w\s']+", text))

    def _matches(keywords: set[str]) -> bool:
        for kw in keywords:
            if kw in text:
                return True
        return False

    # Ordered checks
    if _matches(_STORYBOARD_KEYWORDS):
        return Intent.STORYBOARD
    if _matches(_CODE_KEYWORDS):
        return Intent.CODE
    if _matches(_SCRIPT_KEYWORDS):
        return Intent.SCRIPT
    if _matches(_STORY_KEYWORDS):
        return Intent.STORY
    if _matches(_IMAGE_KEYWORDS):
        return Intent.IMAGE
    if _matches(_VIDEO_KEYWORDS):
        return Intent.VIDEO
    if _matches(_DOCUMENT_KEYWORDS):
        return Intent.DOCUMENT
    if _matches(_PRODUCTION_KEYWORDS):
        return Intent.PRODUCTION
    if _matches(_ANALYTICS_KEYWORDS):
        return Intent.ANALYTICS
    if _matches(_BUDGET_KEYWORDS):
        return Intent.BUDGET
    if _matches(_RISK_KEYWORDS):
        return Intent.RISK
    if _matches(_RESEARCH_KEYWORDS):
        return Intent.RESEARCH
    if _matches(_BUSINESS_KEYWORDS):
        return Intent.BUSINESS

    return Intent.GENERAL


# ── Specialist assignment ─────────────────────────────────────────────────────

# Maps Intent → specialist name (matches keys in specialist_engines.get_engine_status)
_INTENT_TO_SPECIALIST: dict[Intent, str] = {
    Intent.CODE:       "chatgpt",
    Intent.SCRIPT:     "chatgpt",
    Intent.STORY:      "chatgpt",
    Intent.RESEARCH:   "chatgpt",
    Intent.BUSINESS:   "chatgpt",

    Intent.IMAGE:      "gemini",
    Intent.VIDEO:      "gemini",
    Intent.STORYBOARD: "gemini",
    Intent.DOCUMENT:   "gemini",

    Intent.PRODUCTION: "watsonx",
    Intent.ANALYTICS:  "watsonx",
    Intent.BUDGET:     "watsonx",
    Intent.RISK:       "watsonx",

    Intent.GENERAL:    "pabu_core",   # No specialist — Pabu handles this directly
}


def route(intent: Intent) -> str:
    """
    Given an Intent, return the specialist engine name to call.
    Returns "pabu_core" if Pabu should handle it without a specialist.
    """
    return _INTENT_TO_SPECIALIST.get(intent, "chatgpt")


def describe_intent(intent: Intent) -> str:
    """Human-readable label for logging / debug."""
    labels = {
        Intent.CODE:       "Code / Engineering",
        Intent.SCRIPT:     "Script / Screenplay",
        Intent.STORY:      "Story / Narrative",
        Intent.RESEARCH:   "Research / Explanation",
        Intent.BUSINESS:   "Business / Planning",
        Intent.IMAGE:      "Image / Visual",
        Intent.VIDEO:      "Video / Animation",
        Intent.STORYBOARD: "Storyboard Analysis",
        Intent.DOCUMENT:   "Document / PDF",
        Intent.PRODUCTION: "Production / Scheduling",
        Intent.ANALYTICS:  "Analytics / Metrics",
        Intent.BUDGET:     "Budget / Resources",
        Intent.RISK:       "Risk / Compliance",
        Intent.GENERAL:    "General / Creative",
    }
    return labels.get(intent, "Unknown")
