import test from "node:test";
import assert from "node:assert/strict";
import {
  validateNotebook,
  emptyNotebook,
  emptyEntry,
  wordCount,
} from "../src/lib/notebook-store.js";
import { stories } from "../src/data/stories.js";
const ids = stories.map((s) => s.id);
test("all 37 stories have unique persistent identifiers", () => {
  assert.equal(stories.length, 37);
  assert.equal(new Set(ids).size, 37);
});
test("a backup preserves independent notes, progress and favorites", () => {
  const source = emptyNotebook();
  source.entries.robbie = {
    ...emptyEntry(),
    notes: "A human thought.\n<em>Still plain text.</em>",
    quotes: "An interesting line.",
    questions: "What makes a person?",
    status: "read",
    favorite: true,
    finishedDate: "2026-12-06",
  };
  source.entries.reason = {
    ...emptyEntry(),
    notes: "A different thought.",
    status: "reading",
  };
  assert.deepEqual(
    validateNotebook(JSON.parse(JSON.stringify(source)), ids),
    source,
  );
});
test("unknown stories and unrecognized fields cannot enter storage", () => {
  const input = JSON.parse(
    '{"version":1,"selected":"missing","entries":{"missing":{"notes":"ignored"},"__proto__":{"notes":"ignored"},"robbie":{"status":"unread","favorite":true,"html":"<script>"}}}',
  );
  const output = validateNotebook(input, ids);
  assert.equal(output.selected, "robbie");
  assert.deepEqual(Object.keys(output.entries), ["robbie"]);
  assert.equal(output.entries.robbie.html, undefined);
  assert.equal(output.entries.robbie.favorite, true);
});
test("rejects damaged backups before replacing any existing notebook", () => {
  for (const invalid of [
    null,
    {},
    { version: 2, entries: {} },
    { version: 1, entries: [] },
    { version: 1, entries: { robbie: { status: "read", notes: 3 } } },
    { version: 1, entries: { robbie: { status: "unknown" } } },
  ])
    assert.throws(() => validateNotebook(invalid, ids));
});
test("word count handles whitespace and multiline notes", () => {
  assert.equal(wordCount(" \n "), 0);
  assert.equal(wordCount("A thought\n\nworth keeping."), 4);
});
