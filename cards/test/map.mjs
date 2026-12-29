/* node cards/test/map.mjs — the Marauder's Map's pure parts. */
import assert from "node:assert/strict";
import { LAYOUT, buildScene, isCandle, spread, walk } from "../src/hubbubb-map.js";

const now = Date.parse("2026-12-29T12:00:00Z");
const ago = (s) => new Date(now - s * 1000).toISOString();
const hass = {
  areas: { living_room: { name: "Living Room" }, kitchen: { name: "Kitchen" } },
  devices: { d1: { area_id: "kitchen" } },
  entities: {
    "light.lamp": { area_id: "living_room" },
    "light.group": { area_id: "living_room" },
    "light.strip_segment_3": { area_id: "living_room" },
    "light.range": { device_id: "d1" },
    "binary_sensor.k_motion": { device_id: "d1" },
    "binary_sensor.lr_person": { area_id: "living_room" },
    "binary_sensor.window": { area_id: "living_room" },
  },
  states: {
    "light.lamp": { state: "on", attributes: {} },
    "light.group": { state: "on", attributes: { is_hue_group: true } },
    "light.strip_segment_3": { state: "off", attributes: {} },
    "light.range": { state: "unavailable", attributes: {} },
    "binary_sensor.k_motion": { state: "on", last_changed: ago(10), attributes: { device_class: "motion" } },
    "binary_sensor.lr_person": { state: "off", last_changed: ago(30), attributes: { device_class: "motion" } },
    "binary_sensor.window": { state: "on", last_changed: ago(5), attributes: { device_class: "opening" } },
    "binary_sensor.hue_outdoor_motion_sensor_1_motion": { state: "on", last_changed: ago(40), attributes: { device_class: "motion" } },
    "camera.jarvis_camera": { state: "idle", attributes: { people: ["Scott"], animals: ["Milo"] } },
  },
};
const { rooms, trails } = buildScene(hass, LAYOUT, now);
const room = (a) => rooms.find((r) => r.area === a);

assert.deepEqual(room("living_room").lights.map((l) => l.eid), ["light.lamp"]); // no groups, no segments
assert.equal(room("kitchen").lights[0].dead, true); // area through the device
assert.equal(room("kitchen").active, true);
assert.equal(room("living_room").active, true);
assert.deepEqual(room("living_room").names, ["Scott"]);
assert.deepEqual(room("living_room").pets, ["Milo"]);
assert.equal(room("outside").active, true); // area from layout.sensors
assert.equal(room("bedroom").active, false);
assert.equal(room("outside").label, "The Grounds");
assert.equal(room("kitchen").label, "Kitchen");
// outside woke 40s ago, kitchen 10s ago: someone walked from the grounds to the kitchen
assert.deepEqual(trails.map(([a, b]) => [a.area, b.area]), [["outside", "kitchen"]]);

// an old off sensor leaves no prints
const stale = { ...hass, states: { "binary_sensor.k_motion": { state: "off", last_changed: ago(600), attributes: { device_class: "motion" } } } };
assert.equal(buildScene(stale, LAYOUT, now).rooms.find((r) => r.area === "kitchen").active, false);

assert.ok(isCandle("light.a", { attributes: {} }));
assert.ok(!isCandle("light.a", { attributes: { entity_id: ["light.b"] } }));

const r = { x: 0, y: 0, w: 300, h: 200 };
const pts = spread(5, r);
assert.equal(pts.length, 5);
assert.ok(pts.every(([x, y]) => x > 0 && x < 300 && y > 30 && y < 200));
assert.deepEqual(spread(0, r), []);

assert.deepEqual(walk("k", r), walk("k", r)); // same seed holds still
const w = walk("t", r, [0, 0], [220, 0]);
assert.equal(w.length, 10);
assert.ok(w[0][3] && !w[1][3]); // alternating feet
console.log("map ok");
