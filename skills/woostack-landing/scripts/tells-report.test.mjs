// Cases from the live-page test of the first version: each false positive it found
// and each tell it missed, plus the cascade rules those fixes rely on.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseCss, unescape } from "./css.mjs";
import { decodeEntities } from "./html.mjs";
import { checkPage } from "./tells.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const report = (name) => checkPage(path.join(here, "fixtures", "report", name));
const COPY =
  "<p>Plan your beds and see what to sow each week. You get one short list each Monday.</p>";

async function page(t, body, css = "", bodyAttrs = "") {
  const dir = await mkdtemp(path.join(tmpdir(), "tells-report-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = path.join(dir, "index.html");
  await writeFile(
    file,
    `<html><head><style>${css}</style></head><body ${bodyAttrs}>${body}${COPY}</body></html>`,
  );
  return checkPage(file);
}

test("false positive: theme-scoped custom properties stay in their theme", async () => {
  const result = await report("theme-vars.html");
  assert.equal(result.counted.boldDisplayHeadings, 1);
  assert.deepEqual(result.examples.boldDisplayHeadings, ["h2 700: The puddle board"]);
  assert.deepEqual(result.failures, []);
});

test("false positive: a data-reveal component prop is counted, not failed", async () => {
  const result = await report("component-reveal.html");
  assert.deepEqual(result.failures, []);
  assert.equal(result.hard.scrollReveals, 0);
  assert.equal(result.counted.possibleReveals, 14);
  assert.equal(result.counted.heroReveals, 14);
});

test("false positive: descendant selectors and 'typing' animations", async () => {
  const result = await report("typing-dots.html");
  assert.deepEqual(result.failures, []);
  assert.equal(result.counted.boldDisplayHeadings, 0);
  assert.equal(result.counted.pulsingDots, 1);
});

test("false positive: sample data in product mock-ups and ··· placeholders", async () => {
  const result = await report("sample-data.html");
  assert.deepEqual(result.failures, []);
  assert.deepEqual([result.hard.unsourcedStats, result.hard.middotSeparators], [0, 0]);
});

test("false positive: 'real' as the specific word is counted, not failed", async () => {
  const result = await report("real-word.html");
  assert.deepEqual(result.failures, []);
  assert.equal(result.counted.watchWords, 3);
});

test("missed tells: SVG sparkles, cream body class, callout, step circles, split stat", async () => {
  const result = await report("missed-tells.html");
  assert.equal(result.counted.sparkles, 2);
  assert.equal(result.counted.creamBackground, 1);
  assert.equal(result.counted.leftBorderCallouts, 1);
  assert.equal(result.counted.stepNumbers, 3);
  assert.deepEqual(result.stats, ["23%"]);
  assert.deepEqual(result.failures, ["unsourcedStats: 1"]);
});

test("the same stat or middot outside a sample region still fails", async (t) => {
  const result = await page(t, "<p>Today 2,650 kcal</p><p>School · Ms Lee</p>");
  assert.deepEqual([result.hard.unsourcedStats, result.hard.middotSeparators], [1, 1]);
  const hidden = await page(t, '<div aria-label="Our numbers"><p>Used by 2,650 schools</p></div>');
  assert.equal(hidden.hard.unsourcedStats, 1);
});

test("cream background from utility classes and oklch tokens; white is not cream", async (t) => {
  assert.equal((await page(t, "", "", 'class="bg-amber-50"')).counted.creamBackground, 1);
  assert.equal((await page(t, "", "", 'class="bg-[#f6f0e4]"')).counted.creamBackground, 1);
  const oklch = await page(t, "", ":root{--bg:oklch(97.5% 0.02 85)} body{background:var(--bg)}");
  assert.equal(oklch.counted.creamBackground, 1);
  assert.equal((await page(t, "", "body{background:#fff}")).counted.creamBackground, 0);
});

test("pulse names match on word boundaries", async (t) => {
  const css =
    ".a{animation:pulse 2s} .b{animation-name:ping} .c{animation:dotPulse 1s} .d{animation:typing 1s} .e{animation:shipping 1s}";
  const result = await page(
    t,
    '<i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i><i class="e"></i>',
    css,
  );
  assert.equal(result.counted.pulsingDots, 3);
});

test("left-border callouts on any block, but not hairline dividers", async (t) => {
  const css =
    ".c{border-left:4px solid red} .d{border-inline-start-width:3px} .rule{border-left:1px solid #ddd}";
  const result = await page(
    t,
    '<div class="c">A note</div><aside class="d">Tip</aside><div class="rule">Column</div><blockquote style="border-left:1px solid red">Quote</blockquote>',
    css,
  );
  assert.equal(result.counted.leftBorderCallouts, 3);
});

test("step numbers ignore digit runs such as counters and calendars", async (t) => {
  const counter = "<div><span>1</span><span>2</span><span>3</span></div>";
  assert.equal((await page(t, counter)).counted.stepNumbers, 0);
  const counters = await page(
    t,
    '<ol class="s"><li>Join</li><li>Add it</li></ol>',
    ".s li::before{content:counter(step)}",
  );
  assert.equal(counters.counted.stepNumbers, 2);
});

test("cascade: media queries, layers, nesting, combinators and :not", async (t) => {
  const css = `
    @layer base, utilities;
    @layer utilities { .heavy { font-weight: 800; } }
    h1, h2 { font-weight: 500; }
    @media (prefers-color-scheme: dark) { h1 { font-weight: 900; } }
    @media print { h2 { font-weight: 900; } }
    @media (min-width: 768px) { .wide h2 { font-weight: 700; } }
    @media (max-width: 600px) { .narrow h2 { font-weight: 700; } }
    .card { & > h2 { font-weight: 750; } }
    section:not(.plain) > .t { font-weight: 700; }`;
  const body = `<h1 class="heavy">Layered utility loses to unlayered h1</h1>
    <div class="wide"><h2>Wide</h2></div><div class="narrow"><h2>Narrow</h2></div>
    <div class="card"><h2>Card</h2></div><div class="card"><div><h2>Nested deeper</h2></div></div>
    <section><h2 class="t">Not plain</h2></section><section class="plain"><h2 class="t">Plain</h2></section>`;
  const result = await page(t, body, css);
  assert.deepEqual(result.examples.boldDisplayHeadings, [
    "h2 700: Wide",
    "h2 750: Card",
    "h2 700: Not plain",
  ]);
});

test("tracked capitals: theme-scoped tracking and inherited caps", async (t) => {
  const css =
    ":root{--track:0} .brand{--track:.2em} .label{text-transform:uppercase;letter-spacing:var(--track)} .caps{text-transform:uppercase} .caps span{letter-spacing:.1em}";
  const result = await page(
    t,
    '<p class="label">Plain label</p><div class="brand"><p class="label">Brand label</p></div><p class="caps">Display <span>tracked</span></p>',
    css,
  );
  assert.deepEqual(result.examples.trackedCapitals, ["Brand label", "tracked"]);
});

test("invalid CSS hex escapes and HTML numeric references become U+FFFD", () => {
  for (const hex of ["0", "000000", "d800", "DFFF", "110000", "ffffff"])
    assert.equal(unescape(`a\\${hex} b`), "a\ufffdb", hex);
  assert.equal(unescape("\\31 23"), "123");
  assert.equal(unescape("\\1F600"), "\u{1F600}");
  assert.equal(unescape("\\a"), "\n");
  assert.equal(unescape("a\\.b\\:c"), "a.b:c");
  assert.equal(
    decodeEntities("&#x110000;&#0;&#xD800;&#99999999999;&#x41;&#8212;"),
    "\ufffd\ufffd\ufffd\ufffdA\u2014",
  );
  // The whitespace after a hex escape belongs to it; a second space is a combinator.
  const sheet = parseCss(
    ".a\\ffffff{color:red} .b\\0 x{color:red} .c\\d800{color:red} .d\\31  e{color:red}",
  );
  assert.deepEqual(
    sheet.rules.map((r) =>
      r.selectors[0].parts.map((p) => p.compound.classes[0] ?? p.compound.tag),
    ),
    [["a\ufffd"], ["b\ufffdx"], ["c\ufffd"], ["d1", "e"]],
  );
});

test("pages with out-of-range escapes check without throwing", async (t) => {
  const result = await page(
    t,
    "<p>&#x110000; and &#xD800; stay text.</p>",
    ".a\\ffffff{font-weight:700}",
  );
  assert.equal(result.counted.boldDisplayHeadings, 0);
});
