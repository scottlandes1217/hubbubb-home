"""The eval gate's scoring - the part that decides promotion.  python3 test_eval_house.py"""

from eval_house import score, should_promote


def call(name):
    return [{"function": {"name": name, "arguments": {}}}]


assert score("tool", "HassTurnOn", "", call("HassTurnOn")) == (True, None)
assert score("tool", "HassTurnOn", "", call("HassTurnOff")) == (False, None)
assert score("tool", "HassTurnOn", "Turning it on.", call("HassTurnOn"))[1] == "narrated a tool call"
assert score("plain", None, '{"name": "HassTurnOn"}', [])[1] == "tool syntax in speech"
assert score("plain", None, "<tool_call>x", [])[1] == "tool syntax in speech"
assert score("no_tool", None, "I can't check the cameras.", []) == (True, None)
assert score("no_tool", None, "There's a timer for the pasta.", [])[1]
assert score("no_tool", None, "", call("HassTurnOn")) == (False, None)
assert score("no_tool", None, "", call("hand_to_companion")) == (True, None)
assert score("plain", None, "Very well.", []) == (True, None)
assert score("plain", None, "", call("HassTurnOff")) == (False, None)
assert score("clarify", None, "Which one?", []) == (True, None)
assert score("escalate", None, "", call("hand_to_companion")) == (True, None)
assert score("escalate", None, "Here's a script.", []) == (True, None)
# The serving model sees namespaced tools.
assert score("tool", "HassTurnOff", "", call("assist__HassTurnOff")) == (True, None)
assert score("escalate", None, "", call("hubbubb_home__hand_to_companion")) == (True, None)

# Promotion: a miss both models share no longer blocks a better candidate.
miss = {"prompt": "did anyone call?", "why": "x", "reply": ""}
assert should_promote({"score": 24, "hard": [miss]}, {"score": 23, "hard": [miss]})
assert not should_promote({"score": 24, "hard": [{**miss, "prompt": "new"}]}, {"score": 23, "hard": [miss]})
assert not should_promote({"score": 22, "hard": []}, {"score": 23, "hard": []})

# Escalations with Claude's tool calls train those calls, not just its words.
import dataset
from dataset import trace_turns, traced_tools, ns
dataset._FULL["HassTurnOff"] = "assist__homeassistant__HassTurnOff"
turns = trace_turns([{"name": "HassTurnOff", "args": {"name": "path lights"}, "result": "{\"ok\": 1}"}])
assert turns[0]["tool_calls"][0]["function"] == {"name": "assist__homeassistant__HassTurnOff", "arguments": {"name": "path lights"}}
assert turns[1] == {"role": "tool", "content": "{\"ok\": 1}"}
assert trace_turns(None) == [] and ns("hubbubb_home__x") == "hubbubb_home__x"
extra = traced_tools([{"tools": [{"name": "hubbubb_home__fade_lights", "args": {"seconds": 10, "color": "purple"}}]}])
assert extra[0]["function"]["name"] == "hubbubb_home__fade_lights"
assert extra[0]["function"]["parameters"]["properties"] == {"seconds": {"type": "integer"}, "color": {"type": "string"}}
print("ok")
