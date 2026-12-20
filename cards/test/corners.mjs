// displayCorners: per-corner screen radii, including the iPhone Duo cover's
// lopsided corners (square on the hinge side) in every orientation.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const src = readFileSync(new URL("../src/hubbubb-ring-card.js", import.meta.url), "utf8");
const displayCorners = eval(
  "(" + src.slice(src.indexOf("function displayCorners"), src.indexOf("class HubbubbRingCard")) + ")");
const at = (w, h, ins) => {
  globalThis.innerWidth = w;
  globalThis.innerHeight = h;
  return displayCorners(ins);
};

assert.deepEqual(at(466, 678, [0, 84, 34, 0]), [8, 65, 65, 8], "cover portrait: hinge on the left");
assert.deepEqual(at(678, 466, [84, 0, 21, 0]), [65, 65, 8, 8], "cover, camera at the top: hinge at the bottom");
assert.deepEqual(at(678, 466, [0, 0, 21, 84]), [65, 8, 8, 65], "cover, camera on the left: hinge on the right");
assert.deepEqual(at(669, 869, [0, 0, 34, 0]), [18, 18, 58, 58], "Duo open, portrait: HA keeps the top 82pt");
assert.deepEqual(at(669, 951, [0, 0, 34, 0]), [58, 58, 58, 58], "Duo open, portrait, full height");
assert.deepEqual(at(951, 669, [0, 84, 34, 0]), [58, 58, 58, 58], "Duo open, landscape");
assert.deepEqual(at(393, 852, [59, 0, 34, 0]), [56, 56, 56, 56], "an ordinary iPhone");
assert.deepEqual(at(469, 669, [0, 84, 34, 0]), [18, 58, 58, 18], "Split View, right half (camera side)");
assert.deepEqual(at(469, 669, [0, 0, 34, 0]), [58, 18, 18, 58], "Split View, left half");
console.log("corners ok");
