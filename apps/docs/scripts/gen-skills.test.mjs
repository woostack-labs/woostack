import assert from "node:assert/strict";
import test from "node:test";
import { localLinks, parseSkill, renderPage } from "./gen-skills.mjs";

const skill = (description, body = "Body.") =>
  `---\nname: sample\ndescription: ${description}\n---\n\n# sample\n\n${body}\n`;

test("a skill becomes a page, with its own files linked on GitHub", () => {
  const parsed = parseSkill(
    "sample",
    skill('Say "hi".', "[Run](scripts/run.mjs), [site](https://example.com), [below](#below)"),
  );
  assert.deepEqual(localLinks(parsed.body), ["scripts/run.mjs"]);
  const page = renderPage("sample", parsed);
  assert.match(page, /^---\ntitle: sample\ndescription: "Say \\"hi\\"\."\n---\n/);
  assert.match(page, /\]\(https:\/\/github\.com\/[^)]+\/skills\/sample\/scripts\/run\.mjs\)/);
  assert.match(page, /\]\(https:\/\/example\.com\), \[below\]\(#below\)/);
  assert.doesNotMatch(page, /^# sample$/m);
});

test("a skill an assistant would misread fails the build", () => {
  assert.throws(() => parseSkill("other", skill("Fine.")), /is named sample/);
  assert.throws(() => parseSkill("sample", skill("Use it: often.")), /reword/);
  assert.throws(() => parseSkill("sample", "# sample\n"), /needs a name/);
});
