"""What Hubbubb Home lends to whichever language model runs the house.

Home Assistant already ships an excellent Anthropic integration - streaming,
adaptive thinking, prompt caching, model updates - and its own Assist API
already exposes every light, lock and thermostat the user has chosen to
expose. Re-implementing either would mean re-implementing them forever.

So this registers an LLM API instead. Home Assistant merges the selected APIs
into one tool list, which means picking "Assist" and "Hubbubb Home" together
gives the model the house *and* everything below, with no second API key, no
model setting, and no opinion from us about which provider anyone uses.
"""

from __future__ import annotations

import ast
import logging
import operator
import time
from datetime import datetime, timedelta
from typing import Any

import voluptuous as vol
from homeassistant.components.recorder import get_instance, history
from homeassistant.core import HomeAssistant
from homeassistant.helpers import llm
from homeassistant.util import dt as dt_util
from homeassistant.util.json import JsonObjectType

from .companion import CompanionError
from .const import DOMAIN
from .context import recent_block, sessions_block
from .hubbubb import HubbubbError, HubbubbPending
from .intents import _open_items, match_item, pick_list
from .phone import phone_tools
from .speakers import CONFIDENT, SpeakerServiceError

_LOGGER = logging.getLogger(__name__)

API_ID = DOMAIN


def agent_tools(runtime) -> list[llm.Tool]:
    """Every tool the agent gets, which is also what the ring's Skills sheet lists."""
    tools: list[llm.Tool] = [
        RememberTool(runtime),
        RecallTool(runtime),
        ForgetTool(runtime),
        FindRecipeTool(runtime),
        SaveRecipeTool(runtime),
        DeleteRecipeTool(runtime),
        AddToListTool(runtime),
        ReadListTool(runtime),
        CheckOffListTool(runtime),
        SetSpeakerTool(runtime),
        CameraActivityTool(runtime),
        StartTimerTool(runtime),
        CancelTimerTool(runtime),
        TimerStatusTool(runtime),
        FindingsTool(runtime),
        CalculateTool(runtime),
        DateTool(runtime),
    ]
    if runtime.hubbubb is not None:
        tools.append(AskHubbubbTool(runtime))
    if runtime.companion.configured:
        tools.append(EscalateTool(runtime))
        tools.append(UseComputerTool(runtime))
        tools.append(WebSearchTool(runtime))
        tools.append(LookTool(runtime))
        tools.append(LearnItemTool(runtime))
    if runtime.speakers.configured:
        tools.append(TrainWakeWordTool(runtime))
    tools += phone_tools(runtime)
    return tools


class HubbubbAPI(llm.API):
    """Memory, timers, Hubbubb and the overnight findings, as tools."""

    def __init__(self, hass: HomeAssistant, runtime) -> None:
        super().__init__(hass=hass, id=API_ID, name="Hubbubb Home")
        self._runtime = runtime

    async def async_get_api_instance(
        self, llm_context: llm.LLMContext
    ) -> llm.APIInstance:
        runtime = self._runtime
        tools = agent_tools(runtime)

        prompt = runtime.persona()
        # Home Assistant's own Assist API drops its timer tools and adds
        # "This device is not able to start timers." whenever the request
        # arrives without a timer-capable device - a dashboard, the phone
        # app, an automation, a satellite whose firmware never claimed the
        # feature. Models read that line, believe the house has no timers at
        # all, and refuse instead of reaching for start_timer one section
        # further down. Ours are house-wide and kept here, so say so.
        prompt += (
            "\n\nTimers here belong to the house, not to the device being "
            "spoken to: this integration keeps them and the dashboard shows "
            "them. Any claim elsewhere that this device cannot start or "
            "track timers is about that device's own timers and never about "
            "yours - use start_timer, cancel_timer and timer_status "
            "whenever a countdown is asked for, from any device, and never "
            "tell the speaker that timers are unavailable."
        )
        prompt += (
            "\n\nThe house keeps a cookbook. When asked for a recipe or how "
            "to make a dish, call find_recipe first and read from a saved "
            "one if there is a match. If nothing is saved, find a well-rated "
            "recipe online, then in one reply, after all the searching, give "
            "the gist aloud - name, time, the main ingredients - and ask "
            "whether to save it; only the final message is spoken, so never "
            "leave the gist in an earlier one. Only call save_recipe "
            "once the speaker says yes, with the full ingredient list and "
            "steps and the page it came from. Saved recipes are not entities: "
            "they show in the Recipes panel in the Home Assistant sidebar, "
            "so if asked where a saved recipe is, say that."
        )
        # "My favourite X is Y, just say ok" got a bare "ok" and nothing
        # stored: the model took "just say ok" as the whole job.
        prompt += (
            "\n\nWhen the speaker tells you a fact about themselves or the "
            "house - a favourite, a preference, a name, a code, a schedule "
            "(\"my favorite dog breed is beagle\") - call remember with it "
            "before you reply, even if they say \"just say ok\"; that only "
            "sets the reply. When asked what you know about them or the "
            "house (\"what is my favorite...\"), call recall first."
        )
        # A scene or "natural" hands the lights to Hue or Adaptive Lighting;
        # a brightness call after it counts as a manual override and pins
        # them there. The local model liked to add one "to be sure".
        prompt += (
            "\n\nA lighting scene or tone (natural, warm, relax and so on) is "
            "the whole request: call that one tool and stop. Never follow it "
            "with a brightness or other light change unless the speaker asked "
            "for one - natural follows the sun by itself."
        )
        # A short, specific route for the common single-light colour command.
        # The all-house tone intent is also exposed as a tool, and can look
        # tempting beside HassLightSet even though it targets every light and
        # only accepts a small set of colour temperatures.
        prompt += (
            "\n\nFor a direct request to change one named light to a colour "
            "such as red, use the Assist HassLightSet tool for that light "
            "and the requested colour. Do not use JarvisAllLightsTone unless "
            "the speaker explicitly asks to set all the house lights to a "
            "supported tone. Say the light changed only after HassLightSet "
            "succeeds. When asked what colour a light is now, report a colour "
            "only if live context includes colour data; never infer it from "
            "brightness or call a white light warm or cool without evidence."
        )
        # The persona's "say you can't" reads, to a 3B model, as license to
        # improvise a sentence of filler. When the companion exists, the rule
        # is escalate - never guess.
        if runtime.companion.configured:
            # A local model cannot be trusted to notice its own doubt, so the
            # handoff triggers are things it can see: no tool fits, a tool
            # failed, the speaker corrected it, or the speaker asked.
            prompt += (
                "\n\nYour own knowledge stops well before today. For anything "
                "current or outside the house, call web_search and answer only "
                "from what its results say - prefer page_text over snippets; "
                "if the results do not state the answer, say you could not "
                "find it rather than filling in from memory. For anything "
                "physically in the house - finding a thing or a person, "
                "reading a whiteboard or sign, what is on a table - call "
                "look_around; when the speaker holds something up or points "
                "it out and names it, call learn_item. Call "
                "hand_to_companion with the full request, then say only that "
                "you have passed it along, when: no tool of yours fits; a "
                "tool returned an error; the speaker says you were wrong; "
                "or the speaker asks for Claude. A request that asks for "
                "Claude and for something you can do yourself gets both: do "
                "your part and call hand_to_companion with the Claude part. "
                "A lone stray word after a request (\"No!\", \"okay\") is "
                "dictation noise, not a cancellation - only skip part of a "
                "request when the speaker says which part. Speech-to-text "
                "mishears device words: if a word names nothing in the house "
                "but sounds like something that is (bikes, likes or flights "
                "for lights; van for fan), never answer that it does not "
                "exist - reply with only the question, nothing after it: "
                "Did you mean the outside lights sir? When the job needs the "
                "computer itself - files, apps, coding, multi-step work - "
                "call use_computer instead. Opening or bringing up a website "
                "or app (Netflix, YouTube) on the Mac or Mac mini is always "
                "use_computer: media_player.mac_mini is only a music speaker, "
                "and screen mirroring is only for when the speaker says "
                "mirror, screen share or AirPlay. Say something is done only "
                "when its tool succeeded; if it returned an error, say what "
                "failed. Never guess and never apologize at length."
            )
        # Per-turn lines go last. The local model is hybrid/recurrent, so
        # llama.cpp keeps cache checkpoints only near the end of a prompt: a
        # change ~800 tokens from the end (the speaker line, which varies
        # with every voice-match score) re-read all ~15k tokens, 26 s.
        speaker = runtime.speakers.prompt_line(
            getattr(llm_context, "device_id", None),
            getattr(llm_context, "context", None),
        )
        prompt += f"\n\n{speaker}"
        # HA's own date line has no weekday, and a model asked about "today"
        # invents one.
        prompt += f"\n\nToday is {dt_util.now().strftime('%A, %B %-d, %Y')}."
        # Each wake word is a new conversation; these carry the last few
        # minutes and the computer's work across it. Last, for the cache.
        for block in (
            sessions_block(await runtime.claude_sessions()),
            recent_block(runtime.recent, time.time()),
        ):
            if block:
                prompt += f"\n\n{block}"
        return llm.APIInstance(
            api=self,
            api_prompt=prompt,
            llm_context=llm_context,
            tools=tools,
        )


class _RuntimeTool(llm.Tool):
    """Base: every tool here needs the entry's runtime data."""

    def __init__(self, runtime) -> None:
        self._runtime = runtime

    def _speaker(self, llm_context) -> str | None:
        person, _, _ = self._runtime.speakers.resolve(
            getattr(llm_context, "device_id", None),
            getattr(llm_context, "context", None),
        )
        return person

    def _guest(self, llm_context) -> bool:
        """Speaker ID is on and heard nobody it knows - a guest, not a blank.

        Without speaker ID configured there are no guests, only a house that
        never knows who speaks; everything keeps its old open behavior.
        """
        return (
            self._runtime.speakers.configured
            and self._speaker(llm_context) is None
        )


_GUEST_ERROR = (
    "The speaker is not recognized, so this stays closed to guests. Ask who "
    "is speaking; once they say (identify_speaker), try again."
)


class RememberTool(_RuntimeTool):
    name = "remember"
    description = (
        "Store one durable fact about this household - a preference, a "
        "favourite, a schedule, a code, a name, a past decision. Call it "
        "whenever the speaker states such a fact, even when they add 'just "
        "say ok' (that only sets your reply): 'my favorite dog breed is "
        "beagle' -> fact 'Favorite dog breed is beagle.'. Write one short "
        "self-contained sentence; do not store passwords or anything the "
        "speaker asked you to keep out of memory. personal=true files it "
        "under whoever is speaking (their preferences, their schedule); "
        "personal=false makes it a household fact everyone shares."
    )
    parameters = vol.Schema(
        {
            vol.Required("fact"): vol.All(str, vol.Length(min=3, max=500)),
            vol.Optional("personal", default=True): bool,
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        # A guest must not write to the house's memory - household facts
        # included, or "the wifi password is hunter2" from a stranger sticks.
        if self._guest(llm_context):
            return {"error": _GUEST_ERROR}
        person = self._speaker(llm_context) or ""
        if not tool_input.tool_args.get("personal", True):
            person = ""
        try:
            stored = await self._runtime.memory.async_add(
                tool_input.tool_args["fact"], person
            )
        except ValueError as err:
            return {"error": str(err)}
        return {"stored": stored, "for": person or "the household"}


class RecallTool(_RuntimeTool):
    name = "recall"
    description = (
        "Search what you know about this household. Call this before "
        "answering anything about people's preferences, schedules, codes, or "
        "past decisions - your own guess is not a memory."
    )
    parameters = vol.Schema(
        {
            vol.Required("query"): str,
            vol.Optional("limit", default=3): vol.All(
                int, vol.Range(min=1, max=10)
            ),
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        hits = await self._runtime.memory.async_search(
            tool_input.tool_args["query"],
            tool_input.tool_args.get("limit", 3),
            person=self._speaker(llm_context),
        )
        return {"memories": hits, "found": len(hits)}


class ForgetTool(_RuntimeTool):
    name = "forget"
    description = (
        "Delete the single memory that best matches a description. Only when "
        "asked to forget something, and say what was removed."
    )
    parameters = vol.Schema({vol.Required("query"): str})

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        gone = await self._runtime.memory.async_forget(
            tool_input.tool_args["query"]
        )
        if gone is None:
            return {"forgot": None, "detail": "nothing matched"}
        return {"forgot": gone}


class FindRecipeTool(_RuntimeTool):
    name = "find_recipe"
    description = (
        "Search the house's saved recipes by dish name or ingredient. Returns "
        "the best matches with their full ingredients and steps. Call this "
        "before looking online; an empty result means nothing is saved."
    )
    parameters = vol.Schema(
        {vol.Required("query"): vol.All(str, vol.Length(min=1, max=200))}
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        hits = await self._runtime.recipes.async_search(tool_input.tool_args["query"])
        return {"recipes": hits}


class SaveRecipeTool(_RuntimeTool):
    name = "save_recipe"
    description = (
        "Save a recipe to the house's cookbook, after the speaker has agreed "
        "to keep it. Give the complete ingredient list and the steps in order, "
        "one item per entry, the URL it came from if any, its photo URL if "
        "the page had one, and its category: "
        "Breakfast, Mains, Soups, Sides & Salads, Snacks, Desserts or Drinks."
    )
    parameters = vol.Schema(
        {
            vol.Required("title"): vol.All(str, vol.Length(min=1, max=200)),
            vol.Required("ingredients"): [str],
            vol.Required("steps"): [str],
            vol.Optional("source", default=""): str,
            vol.Optional("category", default="Other"): str,
            vol.Optional("image", default=""): str,
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        if self._guest(llm_context):
            return {"error": _GUEST_ERROR}
        a = tool_input.tool_args
        try:
            stored = await self._runtime.recipes.async_save(
                a["title"],
                a["ingredients"],
                a["steps"],
                a.get("source", ""),
                category=a.get("category", "Other"),
                image=a.get("image", ""),
            )
        except ValueError as err:
            return {"error": str(err)}
        return {"saved": stored["title"], "id": stored["id"]}


class DeleteRecipeTool(_RuntimeTool):
    name = "delete_recipe"
    description = (
        "Remove the saved recipe that best matches a name. Only when asked to "
        "delete or remove a recipe; confirm the title in your reply."
    )
    parameters = vol.Schema(
        {vol.Required("query"): vol.All(str, vol.Length(min=1, max=200))}
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        if self._guest(llm_context):
            return {"error": _GUEST_ERROR}
        hits = await self._runtime.recipes.async_search(tool_input.tool_args["query"], 1)
        if not hits:
            return {"deleted": None}
        await self._runtime.recipes.async_delete(hits[0]["id"])
        return {"deleted": hits[0]["title"]}


class AddToListTool(_RuntimeTool):
    name = "add_to_list"
    description = (
        "Put an item on a to-do or shopping list. personal=true means the "
        "speaker's own list (falling back to the household list when they "
        "have none); personal=false means the household list. When the "
        "speaker names a list (\"add paint to house projects\"), pass that "
        "name as list."
    )
    parameters = vol.Schema(
        {
            vol.Required("item"): vol.All(str, vol.Length(min=1, max=200)),
            vol.Optional("personal", default=True): bool,
            vol.Optional("list"): vol.All(str, vol.Length(max=80)),
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        # Same rule as memory: a stranger doesn't write to the house's lists.
        if self._guest(llm_context):
            return {"error": _GUEST_ERROR}
        entity, err = _pick(self, hass, tool_input, llm_context)
        if err:
            return err
        await hass.services.async_call(
            "todo", "add_item",
            {"entity_id": entity, "item": tool_input.tool_args["item"]},
            blocking=True,
        )
        return {
            "added": tool_input.tool_args["item"],
            "list": hass.states.get(entity).name,
        }


class ReadListTool(_RuntimeTool):
    name = "read_list"
    description = (
        "Read the unfinished items on a list. personal=true is the "
        "speaker's own list (or the household's when they have none); "
        "personal=false is the household list. Pass list when the speaker "
        "names one."
    )
    parameters = vol.Schema(
        {
            vol.Optional("personal", default=True): bool,
            vol.Optional("list"): vol.All(str, vol.Length(max=80)),
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        entity, err = _pick(self, hass, tool_input, llm_context)
        if err:
            return err
        return {
            "items": await _open_items(hass, entity),
            "list": hass.states.get(entity).name,
        }


class CheckOffListTool(_RuntimeTool):
    name = "check_off_list"
    description = (
        "Cross an item off a to-do or shopping list (mark it done). Same "
        "personal/list rules as read_list."
    )
    parameters = vol.Schema(
        {
            vol.Required("item"): vol.All(str, vol.Length(min=1, max=200)),
            vol.Optional("personal", default=True): bool,
            vol.Optional("list"): vol.All(str, vol.Length(max=80)),
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        if self._guest(llm_context):
            return {"error": _GUEST_ERROR}
        entity, err = _pick(self, hass, tool_input, llm_context)
        if err:
            return err
        items = await _open_items(hass, entity)
        found = match_item(items, tool_input.tool_args["item"])
        if found is None:
            return {"error": "not on that list", "items": items}
        await hass.services.async_call(
            "todo", "update_item",
            {"entity_id": entity, "item": found, "status": "completed"},
            blocking=True,
        )
        return {"done": found, "list": hass.states.get(entity).name}


def _pick(tool, hass, tool_input, llm_context):
    """The list a tool call means -> (entity_id, None) or (None, error)."""
    spoken = tool_input.tool_args.get("list")
    entity, owner = pick_list(
        hass, tool._runtime, tool._speaker(llm_context),
        tool_input.tool_args.get("personal", True), spoken,
    )
    if owner == "missing":
        return None, {"error": f"there is no list called {spoken}",
                      "lists": [s.name for s in hass.states.async_all("todo")]}
    if entity is None:
        return None, {"error": "no list is configured in the options"}
    return entity, None


class SetSpeakerTool(_RuntimeTool):
    name = "identify_speaker"
    description = (
        "Record who is speaking, when they tell you ('this is Scott') or "
        "answer your question about who they are. This also teaches the "
        "house their voice for next time. Use the name they gave, nothing "
        "invented."
    )
    parameters = vol.Schema(
        {vol.Required("person"): vol.All(str, vol.Length(min=1, max=100))}
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        person = tool_input.tool_args["person"].strip()
        # A mis-split wake word yields the assistant's own name; a profile by
        # that name then swallows everybody's matches. Never enrollable.
        if person.lower() == self._runtime.name.lower():
            return {"error": f"{person} is the assistant's name, not a "
                             "person's - ask who is speaking"}
        self._runtime.speakers.set_override(person)
        result: JsonObjectType = {"speaker": person}
        # The override is the personalization tier and stays immediate; the
        # voice profile is what verification later leans on, so a listed
        # person's device must approve before their profile learns. A person
        # with no device entry trains directly - they cannot be phone-verified
        # anyway, and blocking them would make first-time setup impossible.
        approvals = self._runtime.approvals
        if approvals.configured and approvals.approver_for(person):
            if not await approvals.async_request(
                person, f"Enroll this voice as {person}?"
            ):
                result["training"] = (
                    "not approved from their device; the voice was not enrolled"
                )
                return result
        try:
            await self._runtime.speakers.async_label(person)
        except SpeakerServiceError as err:
            # The override still holds for this conversation; only the
            # voice-profile training was missed.
            result["training"] = f"not recorded: {err}"
        return result


class CameraActivityTool(_RuntimeTool):
    name = "camera_activity"
    description = (
        "Recent detections from the house cameras: motion, and the "
        "doorbell's person/vehicle/animal alerts. Use it whenever asked "
        "about camera activity, motion, or whether anything happened "
        "outside/at the door. Returns each camera's detections in the "
        "window, newest first."
    )
    parameters = vol.Schema(
        {vol.Optional("hours", default=24): vol.All(int, vol.Range(1, 168))}
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        # No guest gate. Whether the cameras saw motion is house state, the
        # same kind of thing as whether a light is on, and "guest" here mostly
        # means Scott on a noisy utterance - speaker ID puts him under the bar
        # roughly as often as over it. Refusing to answer and asking who is
        # speaking was the common case, not the rare one.
        sensors = [
            s.entity_id
            for s in hass.states.async_all("binary_sensor")
            # A phone's "camera in use" sensor also carries device_class
            # motion-ish naming; it is not a house camera.
            if "phone" not in s.entity_id
            and (s.attributes.get("device_class") == "motion"
                 or s.entity_id.rsplit("_", 2)[-2:-1] in (["person"],
                                                          ["vehicle"],
                                                          ["animal"]))
        ]
        if not sensors:
            return {"error": "no camera motion sensors found"}
        hours = tool_input.tool_args["hours"]
        start = dt_util.utcnow() - timedelta(hours=hours)
        changes = await get_instance(hass).async_add_executor_job(
            lambda: history.get_significant_states(
                hass, start, None, sensors, None, False
            )
        )
        # Relative times, not clock times: the model answering has no idea
        # what "8:48 PM Sun" is relative to today (it called tonight's event
        # "yesterday"), but "90 minutes ago" cannot be misread.
        now = dt_util.utcnow()

        def ago(when) -> str:
            minutes = max(0, int((now - when).total_seconds() // 60))
            clock = dt_util.as_local(when).strftime("%-I:%M %p")
            if minutes < 60:
                return f"{minutes} minutes ago at {clock}"
            if minutes < 60 * 24:
                return f"{round(minutes / 60)} hours ago at {clock}"
            # Only past a day does the weekday matter - and paired with
            # "N days ago" it cannot be misread the way a bare "Sun" was.
            day = dt_util.as_local(when).strftime("%A")
            return f"{round(minutes / 60 / 24)} days ago, {day} at {clock}"

        report = []
        for entity_id, states in (changes or {}).items():
            times = [
                ago(s.last_updated) for s in states if s.state == "on"
            ]
            if times:
                name = hass.states.get(entity_id)
                report.append({
                    "camera": name.name if name else entity_id,
                    "detections": times[-5:][::-1],
                    "count": len(times),
                })
        return {
            "window_hours": hours,
            "activity": report or "none - all quiet",
        }


def _outcome(reply, key: str) -> dict:
    """The companion's own ok/detail, under the key the tool reports."""
    reply = reply if isinstance(reply, dict) else {}
    out = {key: reply.get("ok", True) is not False}
    if reply.get("detail"):
        out["detail"] = reply["detail"]
    return out


class EscalateTool(_RuntimeTool):
    name = "hand_to_companion"
    description = (
        "Hand a request to Claude, the much more capable agent on the "
        "companion computer. Always use it when the speaker mentions Claude "
        "(\"ask Claude...\"), says you were wrong, or a tool failed or "
        "use_computer could not do it. Claude answers aloud later, so after "
        "calling this just "
        "acknowledge that it's being worked on - never answer it yourself. "
        "Set new_session only when the speaker's own words ask for a new or "
        "fresh session - never because a tool failed; it opens another "
        "Claude window on the computer."
    )
    parameters = vol.Schema(
        {
            vol.Required("request"): vol.All(str, vol.Length(min=3, max=2000)),
            vol.Optional("new_session", default=False): bool,
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        # No guest gate. This is the local model's only way out of anything it
        # cannot do itself, so gating it on an unreliable voice score made the
        # assistant refuse hard requests from the house's own owner and ask him
        # to identify himself instead. The request lands in a tmux session Scott
        # reads; the speaker's name is prefixed below when it is known.
        text = tool_input.tool_args["request"]
        if person := self._speaker(llm_context):
            text = f"[{person}] {text}"
        # Claude sees what led up to this, not just the one sentence.
        if earlier := recent_block(self._runtime.recent, time.time()):
            text += f"\n\n[Context from the voice puck]\n{earlier}"
        try:
            reply = await self._runtime.companion.async_call(
                "prompt",
                {
                    "text": text,
                    "brain": "claude",
                    "new_session": tool_input.tool_args.get("new_session", False),
                },
            )
        except CompanionError as err:
            return {"error": str(err)}
        # The companion answers 200 even when it held the prompt (Claude busy,
        # "say start a new one") - the model must hear that, not "sent".
        return _outcome(reply, "handed_off")


class UseComputerTool(_RuntimeTool):
    name = "use_computer"
    description = (
        "Do a job on the companion computer: open, find, read or organize "
        "files, run apps, look something up on it, make or edit a project, "
        "or open a website such as Netflix or YouTube in its browser. "
        "A worker on this same local model does it and speaks the result "
        "when finished; anything risky it asks the speaker to confirm first. "
        "After calling this just say it's being done."
    )
    parameters = vol.Schema(
        {vol.Required("task"): vol.All(str, vol.Length(min=3, max=2000))}
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        text = tool_input.tool_args["task"]
        if person := self._speaker(llm_context):
            text = f"[{person}] {text}"
        try:
            reply = await self._runtime.companion.async_call(
                "prompt", {"text": text, "brain": "local"}
            )
        except CompanionError as err:
            return {"error": str(err)}
        return _outcome(reply, "started")


class WebSearchTool(_RuntimeTool):
    name = "web_search"
    description = (
        "Search the web. Use it for anything current or outside the house: "
        "store hours, news, scores, weather elsewhere, facts you are not sure "
        "of. Each result has a snippet; the top ones also carry page_text, "
        "the passages of that page that match the query. Answer from those; "
        "never invent a result. Search with the speaker's own words and never "
        "add a year they did not say - your sense of the year is out of date."
    )
    parameters = vol.Schema(
        {
            vol.Required("query"): vol.All(str, vol.Length(min=2, max=300)),
            vol.Optional("limit", default=5): vol.All(
                int, vol.Range(min=1, max=10)
            ),
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        try:
            results = await self._runtime.companion.async_search(
                tool_input.tool_args["query"], tool_input.tool_args.get("limit", 5)
            )
        except CompanionError as err:
            return {"error": str(err)}
        return {"results": results, "found": len(results)}


class LookTool(_RuntimeTool):
    name = "look_around"
    description = (
        "Your eyes: the camera on the Mac in the living room. Use it for ANY "
        "question about what is physically in the house right now - finding "
        "a thing or a person ('where are my AirPods', 'have you seen my "
        "keys'), reading something ('what's written on the whiteboard', "
        "'what does that sign say'), or what something looks like or is "
        "doing ('is the dog on the couch', 'who is here', 'what's on the "
        "table'). Pass the speaker's question in their own words. It turns "
        "and zooms the camera as needed and answers in words, with the "
        "people it recognizes and any animals. Things the speaker has shown "
        "it before (learn_item) it knows by sight; when it cannot see one it "
        "may report where it was last seen. It only sees that one room and "
        "can take up to a minute. Relay its answer; never describe anything "
        "it did not report. Not for email, files or anything on a screen "
        "elsewhere."
    )
    parameters = vol.Schema(
        {vol.Required("question"): vol.All(str, vol.Length(min=2, max=300))}
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        # No guest gate, as with camera_activity: anyone asking is standing in
        # the house, and this only ever answers in words about one room.
        try:
            return await self._runtime.companion.async_camera(
                "look", {"question": tool_input.tool_args["question"]}
            )
        except CompanionError as err:
            return {"error": str(err)}


class LearnItemTool(_RuntimeTool):
    name = "learn_item"
    description = (
        "Teach the camera what one of the speaker's things looks like, so "
        "look_around can find it by sight later. Use it when they hold "
        "something up or point it out and name it: 'this is my AirPods "
        "case', 'this is what I was looking for' (the name is whatever they "
        "were just looking for), 'the blue mat by the door is my yoga mat'. "
        "Also use it to answer your own question when they tell you what "
        "something is. name: what they call it, short ('AirPods case'). "
        "where: which thing to look at, in their words; leave it out when "
        "they are holding it up. Teaching a name again replaces it. If it "
        "cannot make the thing out, ask them to hold it closer and try again. "
        "Only for a thing in front of the camera - a spoken fact or "
        "preference ('my favorite dog is a beagle') is remember, not this."
    )
    parameters = vol.Schema(
        {
            vol.Required("name"): vol.All(str, vol.Length(min=1, max=60)),
            vol.Optional("where"): vol.All(str, vol.Length(max=200)),
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        args = tool_input.tool_args
        try:
            return await self._runtime.companion.async_camera(
                "learn", {"name": args["name"], "hint": args.get("where", "")}
            )
        except CompanionError as err:
            return {"error": str(err)}


class TrainWakeWordTool(_RuntimeTool):
    name = "train_wake_word"
    description = (
        "Start training a new wake word - the phrase that wakes the voice "
        "pucks - on the companion computer. Use it when asked to learn, "
        "train, or change the assistant's wake word or name. Training runs "
        "for hours and the house announces out loud when the model is ready "
        "to load; loading it onto a puck is a separate, human-approved step. "
        "Only one training runs at a time."
    )
    parameters = vol.Schema(
        {vol.Required("phrase"): vol.All(str, vol.Length(min=2, max=40))}
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        phrase = tool_input.tool_args["phrase"]
        try:
            await self._runtime.speakers.async_train(phrase)
        except SpeakerServiceError as err:
            return {"error": str(err)}
        return {
            "training": phrase,
            "detail": "started; the house will announce when it is ready",
        }


class StartTimerTool(_RuntimeTool):
    name = "start_timer"
    description = (
        "Start a named countdown. Give it a name when the speaker named one "
        "('the pasta'), otherwise leave the name out."
    )
    parameters = vol.Schema(
        {
            vol.Optional("name", default=""): str,
            vol.Optional("hours", default=0): vol.All(int, vol.Range(min=0, max=24)),
            vol.Optional("minutes", default=0): vol.All(int, vol.Range(min=0, max=600)),
            vol.Optional("seconds", default=0): vol.All(int, vol.Range(min=0, max=600)),
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        args = tool_input.tool_args
        total = (
            args.get("hours", 0) * 3600
            + args.get("minutes", 0) * 60
            + args.get("seconds", 0)
        )
        try:
            timer = self._runtime.timers.start(args.get("name", ""), total)
        except ValueError as err:
            return {"error": str(err)}
        return {"started": timer.as_dict()}


class CancelTimerTool(_RuntimeTool):
    name = "cancel_timer"
    description = (
        "Cancel a running countdown. With no name, cancels the one due to "
        "finish next."
    )
    parameters = vol.Schema({vol.Optional("name", default=""): str})

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        timer = self._runtime.timers.find(tool_input.tool_args.get("name") or None)
        if timer is None:
            return {"error": "no timer like that is running"}
        self._runtime.timers.cancel(timer)
        return {"cancelled": timer.name}


class TimerStatusTool(_RuntimeTool):
    name = "timer_status"
    description = "List every countdown that is currently running."
    parameters = vol.Schema({})

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        return {"timers": self._runtime.timers.as_list()}


class FindingsTool(_RuntimeTool):
    name = "house_findings"
    description = (
        "What last night's sweep of the house turned up - things that went "
        "offline or stopped changing. Use it when asked how the house is, or "
        "whether anything is broken."
    )
    parameters = vol.Schema({})

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        report = self._runtime.findings
        return {
            "findings": report.items,
            "last_run": report.last_run,
        }


# A local model without thinking gets sums and calendars wrong while sounding
# sure: Halloween on a Monday, 11:50pm + 40 minutes = 1:20am. These two answer
# exactly, so the model only has to read the result out.
_OPS = {
    ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
    ast.Div: operator.truediv, ast.FloorDiv: operator.floordiv,
    ast.Mod: operator.mod, ast.Pow: operator.pow,
    ast.USub: operator.neg, ast.UAdd: operator.pos,
}


def _arith(node):
    """Numbers and + - * / // % ** only - the model's text is never eval'd."""
    if isinstance(node, ast.Expression):
        return _arith(node.body)
    if isinstance(node, ast.Constant) and type(node.value) in (int, float):
        return node.value
    if isinstance(node, ast.BinOp) and type(node.op) in _OPS:
        left, right = _arith(node.left), _arith(node.right)
        if isinstance(node.op, ast.Pow) and abs(right) > 100:
            raise ValueError("exponent too large")
        return _OPS[type(node.op)](left, right)
    if isinstance(node, ast.UnaryOp) and type(node.op) in _OPS:
        return _OPS[type(node.op)](_arith(node.operand))
    raise ValueError("only numbers and + - * / % ** ( ) are allowed")


def calculate(expression: str) -> float | int:
    expr = expression.replace(",", "").replace("x", "*").replace("×", "*")
    value = _arith(ast.parse(expr, mode="eval"))
    if isinstance(value, float):
        value = round(value, 6)
        if value.is_integer():
            value = int(value)
    return value


def _ordinal(n: int) -> str:
    suffix = "th" if 10 <= n % 100 <= 20 else {1: "st", 2: "nd", 3: "rd"}.get(n % 10, "th")
    return f"{n}{suffix}"


def date_facts(when: str, add_days: int, add_minutes: int, now: datetime) -> dict:
    """The weekday, spoken form and distance from today of a date or time."""
    when = when.strip()
    has_time = bool(when) and len(when) > 10
    if not when or when.lower() in ("now", "today"):
        # "What time is it" arrives as an empty when; leaving the clock out
        # made the model invent one (10:45 PM at 5 pm). "today" and a bare
        # add_days ("a week from now") stay date-only.
        base = now
        has_time = bool(add_minutes) or (when.lower() != "today" and not add_days)
    else:
        # ponytail: ISO only; "next Friday" is the model's to turn into a date
        base = datetime.fromisoformat(when.replace(" ", "T"))
        if base.tzinfo is None and now.tzinfo is not None:
            base = base.replace(tzinfo=now.tzinfo)
    target = base + timedelta(days=add_days, minutes=add_minutes)
    has_time = has_time or bool(add_minutes)
    spoken = f"{target:%A %B} {_ordinal(target.day)}"
    if target.year != now.year:
        spoken += f", {target.year}"
    if has_time:
        hour = target.hour % 12 or 12
        minute = f":{target.minute:02d}" if target.minute else ""
        spoken += f" at {hour}{minute} {'AM' if target.hour < 12 else 'PM'}"
    days = (target.date() - now.date()).days
    return {
        "date": target.date().isoformat(),
        "weekday": f"{target:%A}",
        "spoken": spoken,
        "days_from_today": days,
    }


class CalculateTool(_RuntimeTool):
    name = "calculate"
    description = (
        "Exact arithmetic. Call it for every sum, percentage, tip, unit or "
        "recipe scaling instead of working it out yourself - write the "
        "expression with numbers and + - * / % ** ( ), e.g. 84 * 0.17."
    )
    parameters = vol.Schema(
        {vol.Required("expression"): vol.All(str, vol.Length(min=1, max=200))}
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        try:
            return {"result": calculate(tool_input.tool_args["expression"])}
        except (ValueError, SyntaxError, ZeroDivisionError, OverflowError) as err:
            return {"error": str(err) or "could not calculate that"}


class DateTool(_RuntimeTool):
    name = "date_info"
    description = (
        "Exact calendar and clock facts. Call it for any weekday, date, "
        "\"how many days until\", or time-plus-duration question instead of "
        "working it out yourself. Give when as YYYY-MM-DD or YYYY-MM-DD HH:MM "
        "(24 hour), or leave it empty for now, plus optional add_days or "
        "add_minutes. Read the answer from spoken."
    )
    parameters = vol.Schema(
        {
            vol.Optional("when", default=""): str,
            vol.Optional("add_days", default=0): vol.Coerce(int),
            vol.Optional("add_minutes", default=0): vol.Coerce(int),
        }
    )

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        args = tool_input.tool_args
        try:
            return date_facts(
                args.get("when", ""), args.get("add_days", 0),
                args.get("add_minutes", 0), dt_util.now(),
            )
        except (ValueError, OverflowError) as err:
            return {"error": f"{err}; use YYYY-MM-DD or YYYY-MM-DD HH:MM"}


def profile_for(name: str, people: dict) -> str:
    """An HA user's name -> the linked Hubbubb profile it means.

    Profiles are keyed by whatever was typed (often a first name); HA users
    carry the full one. Unmatched, the name itself, so the caller's "no
    account linked for ..." names the right person.
    """
    full = name.strip().lower()
    for key in (full, full.split()[0]):
        if key in people:
            return key
    return name.strip()


class AskHubbubbTool(_RuntimeTool):
    name = "ask_hubbubb"
    description = (
        "Put a plain-English request to Hubbubb, the household's CRM - "
        "records, correspondence, the inbox. Hubbubb's own agent plans and "
        "runs it, so ask in ordinary words; you do not need field names. "
        "Answers can take a few seconds; a slow one comes back as pending and "
        "the house announces the real answer aloud when it is ready - relay "
        "that and stop, do not retry. When verified people are configured "
        "this may need the speaker to approve on their own device; a denial "
        "is final for that request - do not retry it."
    )
    parameters = vol.Schema({vol.Required("request"): str})

    async def _identify(self, hass, llm_context) -> tuple[str | None, bool]:
        """-> (who is asking, whether that needs a phone tap to confirm).

        A tap only earns its keep where a wrong guess is plausible: a shared
        puck, more than one linked Hubbubb account to pick between, and no
        confident idea who is talking. A phone or dashboard is signed in as
        its owner, a puck in the speaker map belongs to one person's room,
        and with one linked account there is nobody else to mistake them for.
        """
        people = self._runtime.hubbubb_people
        context = getattr(llm_context, "context", None)
        if user_id := getattr(context, "user_id", None):
            user = await hass.auth.async_get_user(user_id)
            if user and not user.system_generated and user.name:
                return profile_for(user.name, people), False
        speakers = self._runtime.speakers
        device_id = getattr(llm_context, "device_id", None)
        person, confidence, source = speakers.resolve(device_id)
        if speakers.owner_of(device_id):
            return person, False
        if len(people) <= 1:
            return person or next(iter(people), None), False
        # The old 0.90 bar was out of reach for real utterances - all 8 of
        # Scott's own enrolment samples score under it - so "knows who is
        # speaking" is the house's ordinary confident match.
        known = source == "told" or confidence >= CONFIDENT
        return person, not (person and known)

    async def async_call(
        self, hass: HomeAssistant, tool_input: llm.ToolInput, llm_context
    ) -> JsonObjectType:
        request = tool_input.tool_args["request"]
        approvals = self._runtime.approvals
        people = self._runtime.hubbubb_people
        person, unsure = await self._identify(hass, llm_context)
        # A tap is only asked for when a wrong guess is plausible. Unsure with
        # no approver to ring (or nobody even to guess) means ask who it is;
        # per-person credentials always need a person, or the call would
        # silently fall back to the shared account.
        tap = unsure and person and approvals.configured
        if (unsure and not tap) or (people and not person):
            return {
                "error": "speaker_not_verified",
                "detail": (
                    "You are not sure who is speaking. Ask who is "
                    "speaking, wait for their answer (identify_speaker), "
                    "then call this again."
                ),
            }
        if tap and not await approvals.async_request(
            person, f"Hubbubb request: {request[:100]}"
        ):
            return {
                "error": (
                    f"{person} did not approve this from their device "
                    "(denied, timed out, or no device is configured for "
                    "them). Denial is final - do not retry."
                )
            }
        client = self._runtime.hubbubb
        if people:
            # The verified speaker acts as themselves in Hubbubb, so the
            # CRM's own permissions are the boundary. The shared account is
            # never a fallback here - "no account" must not become "someone
            # else's account".
            client = people.get(person.lower())
            if client is None:
                return {
                    "error": (
                        f"No Hubbubb account is linked for {person}. Say so; "
                        "an administrator can add one in the integration's "
                        "Hubbubb options."
                    )
                }
        try:
            # One short blocking try; past it the run keeps going and the
            # answer arrives through the announcement policy (quiet hours
            # included) instead of the pipeline holding its breath.
            answer = await client.async_ask(request, wait=20, timeout=22)
        except HubbubbPending as pending:
            announce = self._runtime.announce_message

            async def _done(text: str, ok: bool) -> None:
                await announce(
                    f"Hubbubb says: {text}" if ok
                    else f"Hubbubb couldn't finish that: {text}"
                )

            client.async_wait_background(pending.run_id, _done)
            return {
                "pending": True,
                "detail": (
                    "Hubbubb is working on it; the answer will be announced "
                    "when it is ready. Say so and stop."
                ),
            }
        except HubbubbError as err:
            return {"error": str(err)}
        return {"answer": answer}
