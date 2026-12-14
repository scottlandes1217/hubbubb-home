/* node cards/test/recipes.mjs — the cookbook's pure parts. */
import assert from "node:assert/strict";
import { filterRecipes, formData, parseLines, sourceOf, tabsFor } from "../src/hubbubb-recipes.js";

assert.deepEqual(parseLines("- 2 eggs\n\n1. flour \n• salt\n"), ["2 eggs", "flour", "salt"]);
assert.deepEqual(parseLines(""), []);

const rs = [
  { id: 2, title: "Pancakes", ingredients: ["flour", "eggs"], steps: [], category: "Breakfast" },
  { id: 1, title: "Chicken parm", ingredients: ["chicken", "mozzarella"], steps: [], category: "Mains" },
  { id: 3, title: "Egg cream", ingredients: ["milk"], steps: [] },
];
assert.deepEqual(filterRecipes(rs, "").map((r) => r.id), [1, 3, 2]);
assert.deepEqual(filterRecipes(rs, "EGG").map((r) => r.id), [3, 2]);
assert.deepEqual(filterRecipes(rs, "parm").map((r) => r.id), [1]);
assert.deepEqual(filterRecipes(rs, "tofu"), []);
assert.deepEqual(filterRecipes(rs, "", "Breakfast").map((r) => r.id), [2]);
assert.deepEqual(filterRecipes(rs, "egg", "Other").map((r) => r.id), [3]); // no category = Other
assert.deepEqual(filterRecipes(rs, "", "Desserts"), []);

assert.equal(tabsFor(rs).at(-1), "Other");
assert.ok(!tabsFor(rs.slice(0, 2)).includes("Other"));
assert.equal(tabsFor([])[0], "All");

assert.deepEqual(sourceOf("https://www.food52.com/r/x (Alfie; video https://t.co/y)"), { url: "https://www.food52.com/r/x", host: "food52.com" });
assert.deepEqual(sourceOf("TikTok @a: https://www.tiktok.com/t/Z/"), { url: "https://www.tiktok.com/t/Z/", host: "tiktok.com" });
assert.deepEqual(sourceOf("Grandma"), { text: "Grandma" });

assert.deepEqual(formData({ id: null, title: " Toast ", ingredients: "bread", steps: "toast it", source: "", category: "Breakfast" }), {
  title: "Toast",
  ingredients: ["bread"],
  steps: ["toast it"],
  source: "",
  category: "Breakfast",
  image: "",
});
assert.equal(formData({ id: 7, title: "x", ingredients: "", steps: "", source: " u " }).id, 7);
assert.equal(formData({ title: "x" }).category, "Other");
console.log("recipes ok");
