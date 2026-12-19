"""A conversation agent that hands unmatched speech to the companion.

Point a voice pipeline at this agent (with "prefer handling commands
locally" on, or house commands come here too) and whatever Home Assistant's
own intent engine cannot parse gets typed into the coding agent the
companion fronts. The reply is deliberately not awaited: a coding turn runs
for seconds to minutes, far longer than a voice pipeline will hold the
floor, so this acknowledges the handoff and the companion speaks the real
answer later through the message webhook.

The entity exists only while a companion URL is configured - without one
there is nothing to hand speech to, and an agent that always answers "I
can't reach anything" is worse than no agent.
"""

from __future__ import annotations

import dataclasses
import json
import logging
import re
import time

from homeassistant.components import conversation
from homeassistant.components.conversation.chat_log import DATA_CHAT_LOGS
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_CALL_SERVICE, MATCH_ALL
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import area_registry as ar, device_registry as dr
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.intent import IntentResponse, IntentResponseType

from .companion import CompanionError
from .grounding import (
    leaked_tool_call, nothing_changed, same_request, scope_all_lights, tool_trace,
)
from .const import (
    CONF_ACK,
    CONF_ANNOUNCE,
    CONF_FRONT_DOOR,
    CONF_VOICE,
    DEFAULT_ACK,
    DOMAIN,
    EVENT_SAID,
)
from .speakers import SpeakerServiceError, address, spoken_name

_LOGGER = logging.getLogger(__name__)

# Home Assistant's own agent, retried against below.
HOME_AGENT = "conversation.home_assistant"

# An opening sentence followed by more speech. Speech-to-text on an open mic
# regularly appends whatever else was audible - someone talking, a television -
# to the command, and the combined string matches no intent at all.
TRAILING_SPEECH = re.compile(r"^(.+?[.!?])\s+\S")


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    runtime = hass.data[DOMAIN][entry.entry_id]
    entities: list[conversation.ConversationEntity] = []
    if runtime.companion.configured:
        entities.append(CompanionConversationEntity(entry, runtime))
    brain = runtime.option(CONF_VOICE, CONF_FRONT_DOOR)
    if brain and runtime.speakers.configured:
        entities.append(FrontDoorConversationEntity(entry, runtime, brain))
    async_add_entities(entities)


class CompanionConversationEntity(conversation.ConversationEntity):
    """Types whatever Home Assistant could not answer into the coding agent.

    Implements _async_handle_message, not the older async_process: the base
    class owns the chat session and calls this, so overriding async_process
    instead would sidestep the chat log entirely.
    """

    _attr_should_poll = False

    def __init__(self, entry: ConfigEntry, runtime) -> None:
        self.entry = entry
        self._runtime = runtime
        self._attr_name = runtime.name
        self._attr_unique_id = f"{entry.entry_id}_conversation"

    @property
    def supported_languages(self) -> list[str] | str:
        # The agent reads whatever the speech-to-text produced; no list to
        # filter.
        return MATCH_ALL

    async def _async_handle_message(
        self,
        user_input: conversation.ConversationInput,
        chat_log: conversation.ChatLog,
    ) -> conversation.ConversationResult:
        # Reaching here means Home Assistant could not parse the whole
        # utterance. Before treating it as a coding prompt, give it one more
        # chance at just the opening sentence.
        salvaged = await self._retry_opening_sentence(user_input, chat_log)
        if salvaged is not None:
            return salvaged

        response = IntentResponse(language=user_input.language)
        # The coding agent gets the speaker's name when the house knows it,
        # so its sessions and replies can be theirs.
        person, _, _ = self._runtime.speakers.resolve(
            user_input.device_id, user_input.context
        )
        text = f"[{person}] {user_input.text}" if person else user_input.text
        try:
            await self._runtime.companion.async_call("prompt", {"text": text})
        except CompanionError as err:
            _LOGGER.warning(
                "companion refused %r: %s", user_input.text, err
            )
            response.async_set_speech(f"That didn't get through. {err}")
        else:
            ack = self._runtime.option(CONF_ANNOUNCE, CONF_ACK, DEFAULT_ACK)
            if ack:
                response.async_set_speech(ack)

        return conversation.ConversationResult(
            response=response, conversation_id=chat_log.conversation_id
        )

    async def _retry_opening_sentence(
        self, user_input: conversation.ConversationInput, chat_log
    ) -> conversation.ConversationResult | None:
        """Re-run just the first sentence through Home Assistant's own agent.

        "Turn on kitchen lights. Common interests will let you chat with..."
        is a real transcription of one command plus a television. Trimming to
        the opening sentence turns that back into something HA can act on.
        Returns None whenever the trimmed sentence is no better, so the
        caller falls through to the companion exactly as before.
        """
        match = TRAILING_SPEECH.match(user_input.text.strip())
        if not match:
            return None
        opening = match.group(1).strip()

        try:
            result = await conversation.async_converse(
                hass=self.hass,
                text=opening,
                conversation_id=None,
                context=user_input.context,
                language=user_input.language,
                agent_id=HOME_AGENT,
                device_id=user_input.device_id,
            )
        except Exception:  # never let a salvage attempt break the handoff
            _LOGGER.debug("local retry of %r failed", opening, exc_info=True)
            return None

        if result.response.response_type == IntentResponseType.ERROR:
            return None

        _LOGGER.info(
            "handled %r locally after dropping trailing speech from %r",
            opening,
            user_input.text,
        )
        return conversation.ConversationResult(
            response=result.response, conversation_id=chat_log.conversation_id
        )


ASK = "I don't think we've met. Who am I speaking with?"
# However many strangers, one question per half hour: a television that keeps
# waking the puck should not turn the house into a receptionist.
ASK_COOLDOWN = 1800.0
# An answer to the question must come back this soon to count as one.
ANSWER_WINDOW = 120.0
# The pipeline hands these to an agent with house control rather than
# answering them locally (assist_pipeline's local fallback filter).
LLM_INTENTS = ("HassGetState", "HassMediaSearchAndPlay")
# Asking the local brain the same thing again this soon means its first answer
# did not do it. The repeat goes to Claude, which does it now, and a coding
# session is opened to teach the local brain - Claude stays the fallback.
REPEAT_WINDOW = 300.0
FALLBACK_AGENT = "conversation.claude_conversation"
FIX_PROJECT = "jarvis"
FIX_BRIEF = (
    "Jarvis's local model failed a voice request and Scott had to repeat it. "
    "Claude ({agent}) has already carried out the repeat, so do not perform it "
    "again. Fix the LOCAL model so it handles this kind of request itself next "
    "time: tools, tool descriptions, exposed entities, its prompt (see the "
    "memories jarvis-stays-local-first and intent-script-tools-starve-local-"
    "model). Never point Jarvis at Claude instead. Diagnose with chat_log debug "
    "logging and POST /api/conversation/process to {brain}, verify the fix the "
    "same way, then commit with ha-git. If the local model was in fact right, "
    "change nothing and say so. First ask: {first!r}, local reply: {reply!r}. "
    "Repeat: {repeat!r}. Claude's reply: {fixed!r}."
)


PAIRS_FILE = "hubbubb_home_pairs.jsonl"


def _append_pair(path: str, prompt: str, response: str, tools: list) -> None:
    """One training pair, in the companion's pairs.jsonl shape.

    tools is what Claude called to do it (grounding.tool_trace) - the part
    the local model actually has to learn.
    """
    row = {"date": time.strftime("%Y-%m-%d"), "kind": "escalation",
           "prompt": prompt, "response": response, "note": "repeat",
           "tools": tools}
    with open(path, "a", encoding="utf-8") as handle:
        handle.write(json.dumps(row) + "\n")


class FrontDoorConversationEntity(conversation.ConversationEntity):
    """Asks a returning unrecognized voice who it is, then does what it asked.

    Sits in front of the pipeline's real agent. The pipeline's "prefer
    handling commands locally" must be off: this does that step itself, after
    the question - otherwise "turn on the lights" from a stranger would be
    handled before it ever got here. Every reply also passes through
    address(), so the "sir" written into replies becomes the speaker's title.
    """

    _attr_should_poll = False

    def __init__(self, entry: ConfigEntry, runtime, brain: str) -> None:
        self._runtime = runtime
        self._brain = brain
        self._attr_name = f"{runtime.name} front door"
        self._attr_unique_id = f"{entry.entry_id}_front_door"
        self._pending: dict[str, tuple[str, float]] = {}
        # The brain keeps its own conversation ids. Sharing ours would hand
        # it the pipeline's chat log, whose streaming listener speaks the
        # brain's words straight to TTS - past the title swap.
        self._brain_ids: dict[str, str] = {}
        self._asked = 0.0
        # (when, text, reply) for each request the local brain answered.
        self._tries: list[tuple[float, str, str]] = []

    @property
    def supported_languages(self) -> list[str] | str:
        return MATCH_ALL

    async def _async_handle_message(
        self,
        user_input: conversation.ConversationInput,
        chat_log: conversation.ChatLog,
    ) -> conversation.ConversationResult:
        result = await self._turn(user_input, chat_log)
        reply = result.response.speech.get("plain", {}).get("speech", "")
        person, _, _ = self._runtime.speakers.resolve(
            user_input.device_id, user_input.context
        )
        self._runtime.said(person or "the speaker", user_input.text)
        self._runtime.said("you", reply)
        # The ring card subtitles the puck from this: it cannot see the
        # pipeline's text, only that the satellite is responding.
        self.hass.bus.async_fire(EVENT_SAID, {
            "heard": user_input.text,
            "reply": reply,
            "device_id": user_input.device_id,
            "satellite_id": getattr(user_input, "satellite_id", None),
        })
        return result

    async def _turn(
        self,
        user_input: conversation.ConversationInput,
        chat_log: conversation.ChatLog,
    ) -> conversation.ConversationResult:
        cid = chat_log.conversation_id
        speakers = self._runtime.speakers
        greeting = ""
        pending = self._pending.pop(cid, None)
        if pending and time.time() - pending[1] < ANSWER_WINDOW:
            # This is the answer; what they first asked for runs now.
            greeting = await self._meet(user_input.text)
            user_input = dataclasses.replace(user_input, text=pending[0])
        elif self._should_ask(
            chat_log,
            # Only a satellite's speech has a voice event coming; typed text
            # would just wait out the timeout.
            await speakers.async_event_for(user_input.text)
            if user_input.device_id else None,
        ):
            self._pending[cid] = (user_input.text, time.time())
            self._asked = time.time()
            return self._reply(user_input, chat_log, ASK, ask=True)

        if (home := self._home(user_input)) and (scoped := scope_all_lights(
            user_input.text, home, [
                s.name for s in self.hass.states.async_all(("scene", "script"))
                if s.name.startswith(home.rsplit(" ", 1)[0] + " ")
            ],
        )):
            _LOGGER.info("%r -> %r", user_input.text, scoped)
            user_input = dataclasses.replace(user_input, text=scoped)

        calls: dict[str, tuple[str, str | None]] = {}
        unsub = self.hass.bus.async_listen(
            EVENT_CALL_SERVICE, self._watch(user_input.context.id, calls)
        )
        try:
            earlier = self._repeat_of(user_input.text)
            if earlier and self.hass.states.get(FALLBACK_AGENT):
                result = await self._escalate(user_input, chat_log, earlier)
            else:
                result, by_brain = await self._answer(user_input, chat_log)
                if by_brain:
                    self._tries.append((
                        time.time(),
                        user_input.text,
                        result.response.speech.get("plain", {}).get("speech", ""),
                    ))
        finally:
            unsub()
        speech = result.response.speech.get("plain", {}).get("speech", "")
        if stuck := nothing_changed(calls):
            _LOGGER.warning("%r changed nothing: %s", user_input.text, calls)
            speech = self._stuck_reply(stuck, calls)
        speech = address(
            " ".join(p for p in (greeting, speech) if p),
            speakers.sure_title(user_input.device_id, user_input.context),
        )
        result.response.async_set_speech(speech)
        return conversation.ConversationResult(
            response=result.response,
            conversation_id=cid,
            continue_conversation=result.continue_conversation,
        )

    def _home(self, user_input) -> str | None:
        """The other house this request is about, or None for this one.

        A house is an area called "<Name>'s House". A puck counts for the
        house it sits in, whoever talks to it; the app and dashboards count
        for the signed-in person's house, when they have one.
        """
        areas = ar.async_get(self.hass)
        if user_input.device_id:
            device = dr.async_get(self.hass).async_get(user_input.device_id)
            area = areas.async_get_area(device.area_id) if device and device.area_id else None
            return area.name if area and area.name.lower().endswith("'s house") else None
        person = self._runtime.speakers.login(user_input.context)
        want = f"{person}'s house".lower() if person else None
        return next(
            (a.name for a in areas.async_list_areas() if a.name.lower() == want), None
        )

    def _watch(self, context_id: str, calls: dict):
        """Note each plain on/off this turn makes, with the state it found.

        The call event fires before the service runs, so the state read here
        is the one the call met.
        """
        @callback
        def seen(event: Event) -> None:
            data = event.data.get("service_data") or {}
            service = event.data.get("service")
            if event.context.id != context_id or service not in ("turn_on", "turn_off"):
                return
            # A turn_on that sets brightness or colour changes a light that is
            # already on, so only a bare one is checked.
            if service == "turn_on" and set(data) - {"entity_id"}:
                return
            ids = data.get("entity_id") or []
            for entity_id in [ids] if isinstance(ids, str) else ids:
                state = self.hass.states.get(entity_id)
                calls.setdefault(entity_id, (service, state.state if state else None))
        return seen

    def _stuck_reply(self, stuck: list[str], calls: dict) -> str:
        def name(entity_id):
            state = self.hass.states.get(entity_id)
            return state.name if state else entity_id
        names = " and ".join(name(e) for e in stuck)
        service, state = calls[stuck[0]]
        if state is None or state in ("unavailable", "unknown"):
            return f"Sorry sir, {names} isn't responding, so nothing happened."
        word = "off" if service == "turn_off" else "on"
        return (
            f"Sir, {names} already showed as {word}, so nothing changed. "
            "If it isn't, I'm not reaching it."
        )

    def _should_ask(self, chat_log, event: dict | None) -> bool:
        if not event or not event.get("ask"):
            return False
        if time.time() - self._asked < ASK_COOLDOWN:
            return False
        # Never in the middle of a conversation: a "yes" to a question the
        # house just asked is not the moment for introductions.
        return not any(c.role == "assistant" for c in chat_log.content)

    def _repeat_of(self, text: str) -> tuple[float, str, str] | None:
        """The recent local-brain try this request repeats, taken off the list."""
        now = time.time()
        self._tries = [t for t in self._tries if now - t[0] < REPEAT_WINDOW]
        # The brain just asked something, so this is the answer.
        if self._tries and self._tries[-1][2].rstrip().endswith("?"):
            return None
        for i, t in enumerate(self._tries):
            if same_request(t[1], text):
                return self._tries.pop(i)
        return None

    async def _escalate(
        self,
        user_input: conversation.ConversationInput,
        chat_log: conversation.ChatLog,
        earlier: tuple[float, str, str],
    ) -> conversation.ConversationResult:
        """Claude does the repeated request now; a session fixes the local brain."""
        result = await conversation.async_converse(
            hass=self.hass,
            text=user_input.text,
            conversation_id=None,
            context=user_input.context,
            language=user_input.language,
            agent_id=FALLBACK_AGENT,
            device_id=user_input.device_id,
            satellite_id=user_input.satellite_id,
        )
        fixed = result.response.speech.get("plain", {}).get("speech", "")
        chat_log.async_add_assistant_content_without_tools(
            conversation.AssistantContent(agent_id=self.entity_id, content=fixed)
        )
        _LOGGER.info("repeat of %r went to %s", earlier[1], FALLBACK_AGENT)
        if result.response.response_type != IntentResponseType.ERROR and fixed:
            # The nightly house-model trainer reads this over the Samba mount:
            # a repeat is the clearest sign the local brain got it wrong.
            logs = self.hass.data.get(DATA_CHAT_LOGS) or {}
            log = logs.get(result.conversation_id)
            self.hass.async_add_executor_job(
                _append_pair, self.hass.config.path(PAIRS_FILE),
                user_input.text, fixed, tool_trace(log.content) if log else [],
            )
        if (
            result.response.response_type != IntentResponseType.ERROR
            and self._runtime.companion.configured
        ):
            brief = FIX_BRIEF.format(
                agent=FALLBACK_AGENT, brain=self._brain, first=earlier[1],
                reply=earlier[2], repeat=user_input.text, fixed=fixed,
            )
            self.hass.async_create_background_task(
                self._file_fix(brief), "hubbubb_home fix local brain"
            )
        return result

    async def _file_fix(self, brief: str) -> None:
        try:
            await self._runtime.companion.async_call("prompt", {
                "text": brief, "project": FIX_PROJECT,
                "new_session": True, "fresh": True, "force": True,
            })
        except CompanionError as err:
            _LOGGER.warning("could not open a session to fix the local brain: %s", err)

    async def _meet(self, answer: str) -> str:
        """File the voice under the name given; -> the greeting to lead with."""
        name = spoken_name(answer, self._runtime.name)
        if not name:
            return ""
        speakers = self._runtime.speakers
        speakers.set_override(name)
        try:
            info = await speakers.async_claim(name)
        except SpeakerServiceError as err:
            _LOGGER.warning("could not file the new voice as %s: %s", name, err)
            return f"Hello {name}."
        _LOGGER.info("voice filed as %s: %s", name, info)
        if info.get("new"):
            return f"Nice to meet you {name}."
        return f"Thanks {name}, I'll know your voice better now."

    async def _answer(
        self,
        user_input: conversation.ConversationInput,
        chat_log: conversation.ChatLog,
    ) -> tuple[conversation.ConversationResult, bool]:
        """What the pipeline would have done: local intents, then the brain.

        -> (result, whether the brain answered it).
        """
        cid = chat_log.conversation_id
        # The brain just asked a question, so "yes" answers it - not the
        # Mac-session question the JarvisAnswerYes sentence is waiting for.
        last = next((c for c in reversed(chat_log.content)
                     if c.role == "assistant" and c.content), None)
        asked = cid in self._brain_ids and last and last.content.rstrip().endswith("?")
        response = None if asked else await conversation.async_handle_intents(
            self.hass,
            user_input,
            chat_log,
            intent_filter=lambda r: r.intent.name in LLM_INTENTS,
        )
        # A command with the room's chatter appended matches nothing whole;
        # its opening sentence often does, and the brain must not guess at it.
        if response is None and not asked and (
            match := TRAILING_SPEECH.match(user_input.text.strip())
        ):
            response = await conversation.async_handle_intents(
                self.hass,
                dataclasses.replace(user_input, text=match.group(1).strip()),
                chat_log,
                intent_filter=lambda r: r.intent.name in LLM_INTENTS,
            )
            if response is not None:
                _LOGGER.info("handled %r after dropping trailing speech", match.group(1))
        if response is not None:
            speech = response.speech.get("plain", {}).get("speech", "")
            chat_log.async_add_assistant_content_without_tools(
                conversation.AssistantContent(
                    agent_id=self.entity_id, content=speech
                )
            )
            return conversation.ConversationResult(
                response=response, conversation_id=chat_log.conversation_id
            ), False
        async def converse(text, brain_cid):
            return await conversation.async_converse(
                hass=self.hass,
                text=text,
                conversation_id=brain_cid,
                context=user_input.context,
                language=user_input.language,
                agent_id=self._brain,
                device_id=user_input.device_id,
                satellite_id=user_input.satellite_id,
                extra_system_prompt=user_input.extra_system_prompt,
            )

        try:
            result = await converse(user_input.text, self._brain_ids.get(cid))
            failure = (result.response.speech.get("plain", {}).get("speech", "")
                       if result.response.response_type == IntentResponseType.ERROR
                       else None)
        except (ValueError, HomeAssistantError) as err:
            # ollama down when HA started: its agent never loads ("not found").
            if not self.hass.states.get(FALLBACK_AGENT):
                raise
            result, failure = None, str(err)
        if failure is not None and self.hass.states.get(FALLBACK_AGENT):
            # The brain is unreachable (the nightly trainer stops ollama, for
            # one); its error is no answer to read out. Claude answers instead.
            _LOGGER.warning("brain failed (%s), %r went to %s",
                            failure, user_input.text, FALLBACK_AGENT)
            result = await conversation.async_converse(
                hass=self.hass,
                text=user_input.text,
                conversation_id=None,
                context=user_input.context,
                language=user_input.language,
                agent_id=FALLBACK_AGENT,
                device_id=user_input.device_id,
                satellite_id=user_input.satellite_id,
            )
            speech = result.response.speech.get("plain", {}).get("speech", "")
            chat_log.async_add_assistant_content_without_tools(
                conversation.AssistantContent(agent_id=self.entity_id, content=speech)
            )
            return result, False
        speech = result.response.speech.get("plain", {}).get("speech", "")
        if leaked_tool_call(speech):
            # The brain wrote its tool call as text, so nothing ran. Once more,
            # told so; if it does it again, never read the syntax aloud.
            _LOGGER.warning("brain wrote a tool call as text: %s", speech)
            result = await converse(
                "You wrote a tool call as text instead of calling the tool. "
                "Call it properly now and answer from its result: "
                + user_input.text,
                result.conversation_id,
            )
            if leaked_tool_call(
                result.response.speech.get("plain", {}).get("speech", "")
            ):
                result.response.async_set_speech(
                    "Sorry sir, I fumbled that. Ask me again and I'll get it."
                )
        self._brain_ids[cid] = result.conversation_id
        while len(self._brain_ids) > 50:
            self._brain_ids.pop(next(iter(self._brain_ids)))
        chat_log.async_add_assistant_content_without_tools(
            conversation.AssistantContent(
                agent_id=self.entity_id,
                content=result.response.speech.get("plain", {}).get("speech", ""),
            )
        )
        return result, True

    def _reply(self, user_input, chat_log, speech: str, ask: bool = False):
        response = IntentResponse(language=user_input.language)
        response.async_set_speech(speech)
        chat_log.async_add_assistant_content_without_tools(
            conversation.AssistantContent(agent_id=self.entity_id, content=speech)
        )
        return conversation.ConversationResult(
            response=response,
            conversation_id=chat_log.conversation_id,
            continue_conversation=ask,
        )
