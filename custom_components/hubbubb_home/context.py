"""What the local brain is told about the last few minutes.

Every wake word starts a fresh conversation, so on its own the model never
knows what it was asked thirty seconds ago, or what Claude answered after a
handoff. These build the short prompt blocks that carry that across. Pure
functions over plain data, so they are tested without Home Assistant.
"""

from __future__ import annotations

# Older than this, a remark is a different conversation.
RECENT_WINDOW = 900.0
# Long Claude answers are kept to their opening; the gist is all a follow-up needs.
CLIP = 300


def _clip(text: str, limit: int = CLIP) -> str:
    text = " ".join(str(text).split())
    return text if len(text) <= limit else text[: limit - 1].rstrip() + "…"


def recent_block(recent, now: float, window: float = RECENT_WINDOW) -> str:
    """'Said in the last few minutes' block from (when, who, text) tuples."""
    lines = []
    for when, who, text in recent:
        if now - when > window or not str(text).strip():
            continue
        mins = int((now - when) // 60)
        ago = "just now" if mins < 1 else f"{mins} min ago"
        lines.append(f"- {ago}, {who}: {_clip(text)}")
    if not lines:
        return ""
    return (
        "What was said to and by the house in the last few minutes, oldest "
        "first. The speaker may refer back to it (\"that\", \"it\", \"what I "
        "just asked\") - use it to understand them, and never repeat an "
        "action from it unless asked again:\n" + "\n".join(lines)
    )


def sessions_block(status: dict | None) -> str:
    """What each Claude session on the computer is doing, from /status."""
    sessions = (status or {}).get("sessions") or []
    lines = []
    for s in sessions:
        state = "working now" if s.get("busy") else "idle"
        line = f"- {s.get('label') or s.get('project')}: {state}"
        if s.get("title"):
            line += f", on \"{_clip(s['title'], 80)}\""
        if s.get("last_message"):
            line += f". Last said: {_clip(s['last_message'], 200)}"
        lines.append(line)
    if not lines:
        return ""
    return (
        "Claude coding sessions running on the computer right now. When the "
        "speaker asks how their work is going, what Claude is doing or "
        "whether something finished, answer from this; for anything more, "
        "hand_to_companion:\n" + "\n".join(lines)
    )
