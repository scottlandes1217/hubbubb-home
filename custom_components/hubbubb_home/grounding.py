"""Hold the local house model to what its tools actually did.

A non-thinking local model will say "Done sir" or "I've sent it in a new
session" on a turn where it called nothing at all, and the house then speaks
a lie. Prompt rules did not stop it, so this checks the turn itself: when the
final reply claims an action and no tool that changes anything ran since the
speaker's last message, the model is told so and run again inside the same
turn; if it still does nothing, the reply becomes an honest "I didn't".

Home Assistant gives an integration no hook between an agent's tool loop and
its spoken result, so this wraps the Ollama conversation entity's own loop -
only for agents whose LLM API list includes this integration's API. Streaming
is turned off for those agents, or the pipeline starts speaking the first
sixty characters before the check can run.

The same wrapper fixes the history trim: Ollama's own counts every message as
half a turn, so one tool-heavy turn pushes the speaker's previous request out
of a two-turn window entirely.
"""

from __future__ import annotations

import dataclasses
import importlib
import json
import logging
import re
from types import MappingProxyType

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)

# Tools that only look. A turn whose only calls are these has changed nothing,
# so "done" after them is still a claim with nothing behind it.
READ_ONLY = {
    "GetLiveContext", "GetDateTime", "recall", "find_recipe", "read_list",
    "timer_status", "house_findings", "camera_activity", "calculate",
    "date_info", "web_search", "look_around",
}

# ponytail: phrase heuristic for "it's done". It misses a claim worded some
# other way and costs one extra model call on a false hit; feed the guard's
# catches to the nightly fine-tune if either starts to matter.
#
# The model's own deed ("I've sent it", "Done") needs a tool that acts.
DEED = re.compile(
    r"\b(?:done|all set"
    r"|i(?:'ve| have)\s+(?:now\s+|just\s+|also\s+)?\w+(?:ed|t|n)\b"
    r"|i(?:'ll| will)\s+(?:now\s+|go\s+ahead\s+and\s+)?(?:set|turn|switch|dim|"
    r"send|start|open|apply|put|change|let you know|pass|hand|ask|create|run)\b)",
    re.IGNORECASE,
)
# A state ("the lights are now on") only needs some tool, a look included -
# reading it back from GetLiveContext is the honest way to say it.
STATE = re.compile(
    r"\b(?:(?:is|are)\s+(?:now|being)|(?:has|have)\s+been"
    r"|(?:sent|started|created|applied|switched|turned)\b"
    # 18 November: "are set to 80 percent", "Setting all house lights to 80%".
    r"|set\s+to\b|(?:setting|turning|switching|dimming)\b"
    # 26 November: "The heater is on." - no tool ran, the Dyson stayed off.
    r"|(?:is|are)\s+(?:on|off)\b)",
    re.IGNORECASE,
)

RETRY = (
    "Your last reply said something was done, but you called no tool that "
    "does anything, so nothing happened. Call the tool now if one fits; if "
    "none does, say in one short sentence that you did not do it, without "
    "mentioning tools. Never say something "
    "happened unless a tool result in this turn shows it."
)
FALLBACK = "I didn't actually manage to do that sir."


def turn_tools(content) -> list[str]:
    """Tool names called since the speaker last spoke, API prefix stripped."""
    names: list[str] = []
    for item in reversed(content):
        kind = type(item).__name__
        if kind == "UserContent":
            break
        if kind == "AssistantContent":
            names += [c.tool_name.split("__")[-1] for c in item.tool_calls or ()]
    return names


def ungrounded(content) -> bool:
    """The last reply claims an action that no acting tool backs up."""
    if not content or type(content[-1]).__name__ != "AssistantContent":
        return False
    tools = turn_tools(content)
    text = content[-1].content or ""
    # "Shall I set them to 80?" offers, it claims nothing.
    if text.rstrip().endswith("?"):
        return False
    if DEED.search(text) and all(name in READ_ONLY for name in tools):
        return True
    return bool(STATE.search(text)) and not tools


# ponytail: phrase heuristic for "this needs planning". A chained request
# that reads simple runs without thinking, as before. Length alone is NOT a
# trigger: on the live 15k-token prompt a thinking turn ran 88 s and 159 s
# (2026-12-10), and the 159 s one - a 25-word complaint - is what wedged
# the puck's speaker (voice-pe#643). Only real chains pay that cost.
_ACTION = (r"(?:turn|switch|set|dim|brighten|play|pause|start|stop|open|close|"
           r"lock|unlock|add|remove|make|put|change|cancel|remind|send|tell|"
           r"text|call|move|fade|find|check)")
CHAIN = re.compile(
    r"\b(?:and then|then|after(?:wards| that)?|before|once|until|unless|if|"
    r"every|each|while|as well as|and also)\b"
    rf"|\b{_ACTION}\b.*\band\b.*\b{_ACTION}\b",
    re.IGNORECASE,
)


# Past this many words it is a complaint or a story with a command in it, not
# a chain to plan: three such turns thought for 18-23 s each on 2027-01-01
# ("I told you to turn it on and put it to 68 degrees"). They answer fine
# without thinking, as every other turn does.
THINK_MAX_WORDS = 16


def multi_step(text: str) -> bool:
    """A request worth thinking about first: short, and chained or conditional."""
    text = (text or "").strip()
    return len(text.split()) <= THINK_MAX_WORDS and bool(CHAIN.search(text))


def last_user_text(content) -> str:
    for item in reversed(content):
        if type(item).__name__ == "UserContent":
            return item.content or ""
    return ""


def tool_trace(content, clip: int = 4000) -> list[dict]:
    """The tool calls and results of the last turn, for training.

    What Claude actually did when the local brain failed - the tool, its
    arguments, and what came back - is the lesson; its spoken reply alone
    teaches the local model to claim things without calling anything.
    """
    start = 0
    for i, item in enumerate(content):
        if type(item).__name__ == "UserContent":
            start = i + 1
    calls: dict[str, dict] = {}
    for item in content[start:]:
        kind = type(item).__name__
        if kind == "AssistantContent":
            for call in item.tool_calls or ():
                calls[call.id] = {"name": call.tool_name,
                                  "args": dict(call.tool_args or {}), "result": ""}
        elif kind == "ToolResultContent" and item.tool_call_id in calls:
            result = json.dumps(item.tool_result, default=str)
            calls[item.tool_call_id]["result"] = (
                result if len(result) <= clip else result[:clip] + "…")
    return list(calls.values())


def trim_by_turns(messages: list, turns: int) -> list:
    """System prompt + the last `turns` exchanges + the message in progress."""
    if turns < 1:
        return messages
    users = [i for i, m in enumerate(messages) if m.role == "user"]
    if len(users) <= turns + 1:
        return messages
    return [messages[0], *messages[users[-(turns + 1)] :]]


_original: dict = {}
# Tokens a thinking turn may spend on thought plus answer.
THINK_BUDGET = 2048


# The exact tool list the local model is served, as Ollama receives it. The
# house-model trainer reads it over the Samba mount so it trains on the real
# names and schemas ("assist__homeassistant__GetLiveContext"), not guesses.
TOOLS_FILE = "hubbubb_home_tools.json"
_served: dict = {}


def _write_json(path: str, data) -> None:
    with open(path, "w", encoding="utf-8") as handle:
        json.dump(data, handle, indent=1, default=str)


def _dump_tools(hass, chat_log) -> None:
    api, fmt = getattr(chat_log, "llm_api", None), _served.get("format")
    if api is None or fmt is None:
        return
    names = tuple(t.name for t in api.tools)
    if _served.get("names") == names:
        return
    _served["names"] = names
    try:
        tools = [fmt(t, api.custom_serializer) for t in api.tools]
    except Exception:  # a schema Ollama's own formatter can't take; not ours to fix
        _LOGGER.debug("could not format the served tools", exc_info=True)
        return
    hass.async_add_executor_job(_write_json, hass.config.path(TOOLS_FILE), tools)


async def async_install(hass) -> None:
    """Wrap the Ollama agent class once; a no-op if Ollama isn't loadable."""
    if _original:
        return
    from homeassistant.components import conversation

    try:
        # Importing ollama reads package metadata from disk - not on the loop.
        module = await hass.async_add_import_executor_job(
            importlib.import_module, "homeassistant.components.ollama.conversation"
        )
    except ImportError:
        return
    Entity = module.OllamaConversationEntity
    try:
        entity_module = await hass.async_add_import_executor_job(
            importlib.import_module, "homeassistant.components.ollama.entity"
        )
        _served["format"] = getattr(entity_module, "_format_tool", None)
    except ImportError:
        pass
    if not all(hasattr(Entity, a) for a in ("_async_handle_chat_log", "_trim_history")):
        _LOGGER.warning("Ollama agent changed shape; Jarvis grounding is off")
        return

    loop, trim = Entity._async_handle_chat_log, Entity._trim_history
    streaming = Entity.__dict__.get("_attr_supports_streaming", False)

    def ours(entity) -> bool:
        return DOMAIN in (entity.subentry.data.get("llm_hass_api") or ())

    def thinker(entity, data):
        # The same model with think on, for this turn only: Ollama reads the
        # subentry on every call. Qwen only - llama3.2 has no thinking mode.
        model = str(data.get("model", "")).lower()
        if data.get("think") or not ("qwen" in model or "jarvis-house" in model):
            return None
        return dataclasses.replace(
            entity.subentry, data=MappingProxyType({**data, "think": True})
        )

    def roomy(client):
        # The model's num_predict (512, so it can't ramble) also counts
        # thinking: a chained request thought for 512 tokens and answered ''.
        # Ollama's agent sends only num_ctx, so widen it on think=True calls.
        chat = client.chat
        if getattr(chat, "_hubbubb_roomy", False):
            return

        async def wrapped(*args, **kwargs):
            if kwargs.get("think") is True:
                kwargs["options"] = {**(kwargs.get("options") or {}),
                                     "num_predict": THINK_BUDGET}
            return await chat(*args, **kwargs)

        wrapped._hubbubb_roomy = True
        client.chat = wrapped

    async def grounded(self, chat_log, structure=None):
        original = self.subentry
        if ours(self) and multi_step(last_user_text(chat_log.content)):
            if swapped := thinker(self, original.data):
                _LOGGER.debug("thinking first: %r", last_user_text(chat_log.content))
                roomy(self.entry.runtime_data)
                self.subentry = swapped
        try:
            await _grounded(self, chat_log, structure)
        finally:
            self.subentry = original
        if ours(self):
            _dump_tools(self.hass, chat_log)

    async def _grounded(self, chat_log, structure=None):
        await loop(self, chat_log, structure)
        if structure is not None or not ours(self) or not ungrounded(chat_log.content):
            return
        _LOGGER.info("Ungrounded claim, retrying: %r", chat_log.content[-1].content)
        chat_log.content.append(conversation.SystemContent(content=RETRY))
        await loop(self, chat_log, structure)
        if ungrounded(chat_log.content):
            chat_log.async_add_assistant_content_without_tools(
                conversation.AssistantContent(agent_id=self.entity_id, content=FALLBACK)
            )

    def trimmed(self, message_history, max_messages):
        if not ours(self):
            return trim(self, message_history, max_messages)
        message_history.messages = trim_by_turns(
            message_history.messages, int(max_messages)
        )

    _original.update(
        cls=Entity, loop=loop, trim=trim, streaming=Entity.__dict__.get("supports_streaming")
    )
    Entity._async_handle_chat_log = grounded
    Entity._trim_history = trimmed
    Entity.supports_streaming = property(lambda self: streaming and not ours(self))


def async_uninstall() -> None:
    if not _original:
        return
    cls = _original["cls"]
    cls._async_handle_chat_log = _original["loop"]
    cls._trim_history = _original["trim"]
    if _original["streaming"] is None:
        del cls.supports_streaming
    else:
        cls.supports_streaming = _original["streaming"]
    _original.clear()


# States that already are what a turn_on / turn_off asks for. A Samsung that
# HA cannot reach reads "off", so turning it off "works" and changes nothing.
_OFF = frozenset(("off", "standby", "idle_off"))
_DEAD = frozenset(("unavailable", "unknown"))


def nothing_changed(calls: dict[str, tuple[str, str | None]]) -> list[str]:
    """Entities a turn's on/off calls could not have changed; [] if any could.

    calls maps entity_id -> (service, state when the call was made). Only
    when every target was already there (or unreachable) does it count: "turn
    off the lights" with half of them off already is a normal request.
    """
    stuck = [
        e for e, (service, state) in calls.items()
        if state is None or state in _DEAD
        or (service == "turn_off" and state in _OFF)
        or (service == "turn_on" and state not in _OFF)
    ]
    return stuck if calls and len(stuck) == len(calls) else []


# Words that carry no request of their own, so "set my lights to my bright
# scene" and "set the lights to bright" read as the same ask. "on/off/up/down"
# are kept on purpose: they are the whole difference between two commands.
_FILLER = frozenset(
    "a an the my our your to please can could would you i me it in of for "
    "just said again now jarvis hey ok okay so".split()
)
# Share of the shorter request's words the longer one must contain. The
# tuning knob: lower catches looser rewordings, and more false repeats.
SAME_REQUEST = 0.8


def same_request(a: str, b: str) -> bool:
    """Whether b is the speaker asking for a again, perhaps reworded."""
    words = [
        {w for w in re.findall(r"[a-z0-9']+", t.lower()) if w not in _FILLER}
        for t in (a, b)
    ]
    # One word ("yes", "no", "blue") is an answer, never a repeat of anything.
    if min(map(len, words)) < 2:
        return False
    return len(words[0] & words[1]) / min(map(len, words)) >= SAME_REQUEST


# A tool call the local model wrote out as text instead of making it -
# `hubbubb-home__web_search(query="...")`, a <tool_call> block, or bare JSON.
# Spoken aloud it is gibberish, and the tool never ran.
_LEAKED_CALL = re.compile(r'\w__\w+\s*\(|<tool_call>|^\W*\{\s*"(name|function)"\s*:')


def leaked_tool_call(speech: str) -> bool:
    return bool(_LEAKED_CALL.search(speech or ""))


ALL_LIGHTS = re.compile(r"\ball (?:of )?(?:the )?lights\b", re.IGNORECASE)
# custom_sentences/en/jarvis_everything.yaml's forms of script.everything_off
EVERYTHING_OFF = re.compile(
    r"\b(?:everything (?:off|down)|off everything|it all off|(?:off all|all off)$"
    r"|whole house)\b", re.IGNORECASE,
)
PERCENT = re.compile(r"\b(\d{1,3})\s*(?:%|percent\b)", re.IGNORECASE)


def scope_all_lights(text: str, home: str, scenes=()) -> str | None:
    """Point "all the lights" at one house's area; -> the new text, or None.

    `home` is the area ("Heather's House"), `scenes` that house's scene names
    ("Heather's Movie"). Rewritten to the forms Home Assistant's own grammar
    keeps the area in - "all the lights in X off" and "dim all the lights in
    X to 40%" match intents that drop it, which would reach the whole house.
    """
    if EVERYTHING_OFF.search(text):
        # ponytail: "everything" there is its lights - all the house has. Turn
        # off the area's other domains too once it gets plugs or a TV.
        return f"turn off all the lights in {home}"
    if not ALL_LIGHTS.search(text):
        return None
    rest = ALL_LIGHTS.sub(" ", text).lower()
    for scene in scenes:
        word = scene.split("'s ", 1)[-1].lower()
        if re.search(rf"\b{re.escape(word)}\b", rest):
            return f"activate {scene}"
    where = f"all the lights in {home}"
    if match := PERCENT.search(rest):
        return f"set {where} to {match.group(1)} percent"
    if re.search(r"\boff\b", rest):
        return f"turn off {where}"
    if re.search(r"\bon\b", rest):
        return f"turn on {where}"
    # colours and the rest: "set all the lights in X to red" keeps the area
    return ALL_LIGHTS.sub(where, text)
