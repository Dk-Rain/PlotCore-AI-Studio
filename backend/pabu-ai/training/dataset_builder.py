"""
PABU Dataset Builder
======================
Converts PlotCore project exports and creative writing examples into
JSONL training samples for PABU fine-tuning.

Training data files in training/data/:
    pabu_v1.jsonl               — core PlotCore creative director pairs (built by this script)
    pabu_voice_conversational.jsonl — voice greeting, wake-word, TTS/STT interaction pairs
    pabu_story_ideas.jsonl      — Story Ideas Lab: genre prompts, word prompts, conversational brainstorming
    pabu_daily_interaction.jsonl    — Daily human greetings and casual conversational exchanges

All *.jsonl files in training/data/ are automatically picked up by trainer.py.

Usage:
    python dataset_builder.py --input exports/ --output training/data/pabu_v1.jsonl
"""

import argparse
import json
from pathlib import Path
from typing import Iterator


# ── Seed examples ─────────────────────────────────────────────────────────────
# These are hand-crafted PABU-style instruction/output pairs.
# Add more here or load from external files.

SEED_EXAMPLES: list[dict] = [
    {
        "instruction": "Review my script for plot holes.",
        "input":       "Project: The Lost Kingdom. Genre: Fantasy. Scenes: 12.",
        "output":      "**Plot hole detected in Act 2**: Marcus learns the kingdom's secret in scene 5, but scene 8 shows him acting surprised at the same revelation. Fix: move the revelation to scene 8, or add a scene showing Marcus keeping it secret. No other plot holes found. Quality: **Good** with one fix needed.",
    },
    {
        "instruction": "Suggest a villain for my animated fantasy story.",
        "input":       "Hero: a teenage girl who talks to animals. Setting: enchanted forest.",
        "output":      "**The Silent Warden** — an ancient tree spirit who believes humans destroy everything they touch. He doesn't speak; he commands through roots and vines. Motivation: grief (his forest was burned by settlers centuries ago). Arc: he can be redeemed if the hero proves humans can protect nature. Visual: bark-like skin, hollow eyes that glow ember-orange, moss cloak.",
    },
    {
        "instruction": "What's wrong with my character's voice in scene 3?",
        "input":       "Character: David. Issue: voice sounds inconsistent with earlier scenes.",
        "output":      "I detected a **tone shift** in David's voice between scenes 1–2 (calm, measured) and scene 3 (rushed, high-pitch). Likely cause: different recording session or microphone placement. **Auto-fix available**: normalize pitch to match scenes 1–2. Also check: breath noise at 00:34 in scene 3 needs a noise gate pass.",
    },
    {
        "instruction": "Give me 3 animated short film concepts under 5 minutes.",
        "input":       "Target audience: children 6–10. Tone: adventurous and funny.",
        "output":      "1. **The Map That Moves** — a girl's treasure map keeps changing every time she looks away. 5-minute mystery-comedy with a twist: the map is alive and leading her to a friend, not treasure.\n\n2. **Robot Chef** — a kitchen robot programmed to cook follows a stray cat into the wild and has to recreate a 5-star meal using only forest ingredients. Visual comedy gold.\n\n3. **Bubble Town** — a whole city lives inside floating soap bubbles. When a kid sneezes, disaster strikes. Slapstick + problem-solving.",
    },
    {
        "instruction": "Optimise my render queue.",
        "input":       "Queue: [Dragon's Legacy scene 1-5 (no issues), Galactic Odyssey ep1 (2 audio errors), Neon Warriors (unreviewed)].",
        "output":      "**Recommended queue order**:\n1. **Dragon's Legacy scenes 1–5** — no issues, render immediately.\n2. **Fix Galactic Odyssey audio first** — 2 errors will corrupt the output. Auto-fix available, then queue.\n3. **Hold Neon Warriors** — unreviewed projects shouldn't render. Run PABU review first.\n\nEstimated total render time: ~42 minutes after fixes.",
    },
]


def yield_seeds() -> Iterator[dict]:
    """Yield the built-in seed examples."""
    yield from SEED_EXAMPLES


def load_raw_exports(folder: Path) -> Iterator[dict]:
    """
    Load .json project export files and convert them to training samples.
    Expected export format (PlotCore project JSON):
        { "title": "...", "scenes": [...], "characters": [...], "script": "..." }
    """
    for p in folder.glob("**/*.json"):
        try:
            data = json.loads(p.read_text(encoding="utf-8"))
        except Exception:
            continue

        title  = data.get("title", p.stem)
        script = data.get("script", "")
        chars  = ", ".join(c.get("name", "") for c in data.get("characters", []))
        scenes = len(data.get("scenes", []))

        if script:
            yield {
                "instruction": f"Review the script for '{title}'.",
                "input":       f"Characters: {chars}. Scenes: {scenes}.",
                "output":      f"Reviewing '{title}': script has {len(script.split())} words across {scenes} scenes. [Add specific PABU review here]",
            }


def build(input_folder: Path | None, output_file: Path) -> None:
    samples: list[dict] = []

    for sample in yield_seeds():
        samples.append(sample)

    if input_folder and input_folder.exists():
        for sample in load_raw_exports(input_folder):
            samples.append(sample)

    output_file.parent.mkdir(parents=True, exist_ok=True)
    with open(output_file, "w", encoding="utf-8") as f:
        for s in samples:
            f.write(json.dumps(s, ensure_ascii=False) + "\n")

    print(f"[Dataset] Wrote {len(samples)} samples → {output_file}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="PABU Dataset Builder")
    parser.add_argument("--input",  type=Path, default=None,                              help="Folder of PlotCore project JSON exports")
    parser.add_argument("--output", type=Path, default=Path("training/data/pabu_v1.jsonl"), help="Output JSONL file path")
    args = parser.parse_args()
    build(args.input, args.output)
