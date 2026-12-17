import { test } from "node:test";
import assert from "node:assert/strict";
import { splitMessage, stripMention } from "../src/utils.js";
import { ChannelMemory } from "../src/memory.js";

test("splitMessage leaves short text alone", () => {
  assert.deepEqual(splitMessage("halo"), ["halo"]);
});

test("splitMessage cuts long text under the limit", () => {
  const text = Array.from({ length: 120 }, (_, i) => `baris ${i} ` + "x".repeat(30)).join("\n");
  const chunks = splitMessage(text, 500);
  assert.ok(chunks.length > 1);
  for (const c of chunks) assert.ok(c.length <= 500);
  assert.equal(chunks.join("\n").replace(/\s+/g, ""), text.replace(/\s+/g, ""));
});

test("stripMention removes both mention forms", () => {
  assert.equal(stripMention("<@123> halo <@!123> bro", "123"), "halo  bro");
});

test("stripMention removes the bot's managed role mention", () => {
  assert.equal(stripMention("<@&999> kasih ide", "123", "999"), "kasih ide");
});

test("ChannelMemory keeps only the last N messages per channel", () => {
  const mem = new ChannelMemory(3);
  for (let i = 0; i < 5; i++) mem.push("a", "user", `m${i}`);
  mem.push("b", "user", "other");
  assert.deepEqual(mem.get("a").map((m) => m.content), ["m2", "m3", "m4"]);
  assert.equal(mem.get("b").length, 1);
  mem.clear("a");
  assert.deepEqual(mem.get("a"), []);
});
