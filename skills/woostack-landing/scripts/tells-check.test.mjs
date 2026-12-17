import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { checkPage } from "./tells-check.mjs";
import { bannedWords, checkCopy, readingGrade, WATCH_WORDS } from "./copy-check.mjs";
import { parseHtml, textOf } from "./html.mjs";
import { colorsIn } from "./values.mjs";

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = (name) => path.join(here, "fixtures", name);

async function cli(script, args) {
  try {
    const { stdout } = await run(process.execPath, [path.join(here, script), ...args]);
    return { code: 0, stdout };
  } catch (error) {
    return { code: error.code, stdout: error.stdout, stderr: error.stderr };
  }
}

async function page(t, body, css = "") {
  const dir = await mkdtemp(path.join(tmpdir(), "tells-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const filler =
    "<p>Plan your beds and see what to sow each week. You get one short list each Monday.</p>";
  const file = path.join(dir, "index.html");
  await writeFile(
    file,
    `<html><head><style>${css}</style></head><body>${body}${filler}</body></html>`,
  );
  return checkPage(file);
}

test("seeded fixture fails on every hard tell and counts the soft ones", async () => {
  const result = await checkPage(fixture("seeded.html"));
  assert.equal(result.hard.bannedWords, 4);
  assert.equal(result.counted.watchWords, 1);
  assert.equal(result.hard.middotSeparators, 4);
  assert.deepEqual(result.stats, ["10x", "99.9%", "10,000+"]);
  assert.equal(result.hard.trackedCapitals, 2);
  assert.equal(result.counted.boldDisplayHeadings, 3);
  assert.equal(result.hard.boldDisplayHeadings, undefined);
  assert.ok(!result.failures.some((f) => f.startsWith("boldDisplayHeadings")));
  assert.equal(result.hard.scrollReveals, 5);
  for (const key of [
    "arrowActions",
    "sparkles",
    "pulsingDots",
    "italicHeadingWords",
    "glowEffects",
    "purpleBlueGradients",
    "creamBackground",
    "leftBorderCallouts",
    "tiltOnHover",
    "heroReveals",
  ]) {
    assert.ok(result.counted[key] >= 1, `${key} counted`);
  }
  assert.equal(result.counted.sectionNumberLabels, 3);
  assert.equal(result.counted.arrowActions, 3);
  assert.ok(result.failures.length >= 6);
});

test("clean fixture passes with no hard tells", async () => {
  const result = await checkPage(fixture("clean.html"));
  assert.deepEqual(result.failures, []);
  assert.ok(
    Object.values(result.hard).every(
      (n, k) => n === 0 || Object.keys(result.hard)[k] === "scrollReveals",
    ),
  );
  assert.equal(result.hard.scrollReveals, 1);
  assert.equal(result.counted.heroReveals, 0);
  assert.equal(result.counted.actionTargets, 1);
});

test("CLI exits 1 on the seeded page, 0 on the clean page and 2 on bad usage", async () => {
  const seeded = await cli("tells-check.mjs", [fixture("seeded.html")]);
  assert.equal(seeded.code, 1);
  assert.match(seeded.stdout, /Result: failed/);
  assert.match(seeded.stdout, /unsourced: "10x"/);
  const clean = await cli("tells-check.mjs", [fixture("clean.html"), "--json"]);
  assert.equal(clean.code, 0);
  assert.equal(JSON.parse(clean.stdout)[0].failures.length, 0);
  assert.equal((await cli("tells-check.mjs", [])).code, 2);
  assert.equal((await cli("tells-check.mjs", ["--nope", "x.html"])).code, 2);
});

test("copy-check CLI passes clean copy and fails the seeded page", async () => {
  assert.equal((await cli("copy-check.mjs", [fixture("clean.html")])).code, 0);
  const seeded = await cli("copy-check.mjs", [fixture("seeded.html")]);
  assert.equal(seeded.code, 1);
  assert.match(seeded.stdout, /banned words/);
});

test("numbers with a source on the page are not flagged", async (t) => {
  const sourced = await page(
    t,
    '<figure><p>Teams save 30% of setup time.</p><figcaption><cite>Survey, 2026</cite></figcaption></figure><p data-source="Vendor report">Used by 2,400 schools.</p><p>Read it <sup><a href="#n1">1</a></sup> and 5x more <sup><a href="#n2">2</a></sup>.</p>',
  );
  assert.equal(sourced.hard.unsourcedStats, 0);
  const bare = await page(
    t,
    "<ul><li>3x faster</li><li>Over 50% of teams</li><li>1M+ users</li><li>12 seats</li><li>1280x800 frame</li><li>$1,200 a year</li></ul>",
  );
  assert.deepEqual(bare.stats, ["3x", "50%", "1M+"]);
});

test("tracked capitals come from CSS, utilities, variables or literal capitals", async (t) => {
  const result = await page(
    t,
    '<p class="a">Label</p><p class="uppercase tracking-widest">Label</p><p class="md:uppercase tracking-[0.2em]">Label</p><p class="b">FEATURES</p><p class="c">Normal</p><p class="uppercase tracking-tight">Tight</p>',
    ":root{--t:.12em} .a{text-transform:uppercase;letter-spacing:var(--t)} .b{letter-spacing:2px} .c{letter-spacing:.1em}",
  );
  assert.equal(result.hard.trackedCapitals, 4);
});

test("display weight follows the cascade, utilities and the browser default", async (t) => {
  const light = await page(
    t,
    '<h1>One</h1><h2 class="t">Two</h2>',
    "h1,h2{font-weight:inherit} .t{font-weight:600}",
  );
  assert.equal(light.counted.boldDisplayHeadings, 0);
  const heavy = await page(
    t,
    '<h1>One</h1><h2 class="font-semibold">Two</h2><h2 class="x">Three</h2>',
    ".x{font-weight:var(--w)} :root{--w:800}",
  );
  assert.equal(heavy.counted.boldDisplayHeadings, 2);
  const tierWins = await page(
    t,
    '<h1 class="title">One</h1>',
    ".title{font-weight:500} h1{font-weight:700}",
  );
  assert.equal(tierWins.counted.boldDisplayHeadings, 0);
});

test("scroll reveals above the limit fail, hidden or ignored regions are skipped", async (t) => {
  const reveals =
    '<div data-aos="fade"></div><div class="reveal"></div><div class="v"></div><div data-sal></div><div data-reveal="clip"></div>';
  const result = await page(t, reveals, ".v{animation-timeline:view()}");
  assert.equal(result.hard.scrollReveals, 4);
  assert.equal(result.counted.possibleReveals, 1);
  assert.ok(result.failures.some((f) => f.startsWith("scrollReveals")));
  const ignored = await page(
    t,
    "<div hidden>seamless · 10x</div><pre>truly · 99%</pre><div data-tells-ignore>real</div>",
  );
  assert.deepEqual(
    [ignored.hard.bannedWords, ignored.hard.middotSeparators, ignored.hard.unsourcedStats],
    [0, 0, 0],
  );
});

test("a near-empty client-rendered shell fails instead of passing silently", async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), "tells-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = path.join(dir, "index.html");
  await writeFile(
    file,
    '<html><body><div id="root"></div><script src="/app.js"></script></body></html>',
  );
  const result = await checkPage(file);
  assert.match(result.failures[0], /only 0 words/);
});

test("copy helpers: banned words, reading grade and colour parsing", () => {
  const copy = ["Seamless sync, really quietly. Real talk, truly genuinely."];
  assert.deepEqual(bannedWords(copy), { seamless: 1, quietly: 1, truly: 1, genuinely: 1 });
  assert.deepEqual(bannedWords(copy, WATCH_WORDS), { real: 1 });
  assert.equal(readingGrade(["Too short."]).grade, null);
  const dense = Array(5)
    .fill(
      "Comprehensive organizational transformation necessitates considerable institutional reconfiguration.",
    )
    .join(" ");
  assert.ok(checkCopy([dense]).failures.some((f) => f.startsWith("reading grade")));
  assert.ok(checkCopy([dense], { maxGrade: 60 }).failures.length === 0);
  const [violet, blue] = colorsIn("linear-gradient(#8b5cf6, rgb(59 130 246))");
  assert.ok(violet.h > 255 && violet.h < 310 && blue.h > 190 && blue.h < 255);
  assert.equal(textOf(parseHtml("<p>a &middot; b &rarr;</p>")), "a · b →");
});

test("Lighthouse template carries the agreed budgets and no hard-coded runner", async () => {
  const templates = path.join(here, "..", "templates");
  const config = JSON.parse(
    await readFile(path.join(templates, "lighthouserc.json.template"), "utf8"),
  );
  const a = config.ci.assert.assertions;
  assert.equal(a["largest-contentful-paint"][1].maxNumericValue, 2500);
  assert.ok(a["cumulative-layout-shift"][1].maxNumericValue < 0.1);
  assert.equal(a["categories:performance"][1].minScore, 0.9);
  assert.equal(a["categories:accessibility"][1].minScore, 0.95);
  const workflow = await readFile(path.join(templates, "landing-checks.yml.template"), "utf8");
  assert.match(workflow, /runs-on: \{\{RUNNER\}\}/);
  assert.match(workflow, /tells-check\.mjs/);
});

test("--max-reveals and --max-grade accept only non-negative numbers; bad values are usage errors", async () => {
  const seeded = fixture("seeded.html");
  for (const bad of ["abc", "-1", "", "NaN", "2.5", "Infinity", "--json"]) {
    const result = await cli("tells-check.mjs", [seeded, "--max-reveals", bad]);
    assert.equal(result.code, 2, `--max-reveals ${JSON.stringify(bad)}`);
    assert.match(result.stderr, /usage:/);
  }
  assert.equal((await cli("tells-check.mjs", [seeded, "--max-reveals"])).code, 2);
  for (const bad of ["abc", "-3", "", "1e9"]) {
    assert.equal((await cli("tells-check.mjs", [seeded, "--max-grade", bad])).code, 2);
    assert.equal((await cli("copy-check.mjs", [seeded, "--max-grade", bad])).code, 2);
  }
  // A valid limit still applies: 0 fails the clean page's single reveal, 1 passes it.
  const strict = await cli("tells-check.mjs", [
    fixture("clean.html"),
    "--max-reveals",
    "0",
    "--json",
  ]);
  assert.equal(strict.code, 1);
  assert.match(JSON.parse(strict.stdout)[0].failures[0], /scrollReveals: 1 \(limit 0\)/);
  assert.equal(
    (await cli("tells-check.mjs", [fixture("clean.html"), "--max-reveals", "1"])).code,
    0,
  );
  await assert.rejects(checkPage(fixture("clean.html"), { maxReveals: Number.NaN }), TypeError);
});

test("a missing input is a usage error, not a crash", async () => {
  for (const script of ["tells-check.mjs", "copy-check.mjs"]) {
    const result = await cli(script, [fixture("missing.html")]);
    assert.equal(result.code, 2, script);
    assert.match(result.stderr, /cannot read .*missing\.html \(ENOENT\)/);
    assert.doesNotMatch(result.stderr, /at .*\.mjs:\d+/);
  }
});

test("banned words match standalone words, not hyphenated compounds", async (t) => {
  const compounds = [
    "Sync in real-time. Real-world data, near-real-time charts, quiet-hours mode, seamless-looking UI, truly-local storage.",
  ];
  assert.deepEqual(bannedWords(compounds), {});
  assert.deepEqual(bannedWords(compounds, WATCH_WORDS), {});
  const mixed = ["It is real. Real, not fake: (real) — “real”. Truly quiet."];
  assert.deepEqual(bannedWords(mixed), { truly: 1, quiet: 1 });
  assert.deepEqual(bannedWords(mixed, WATCH_WORDS), { real: 4 });
  assert.deepEqual(bannedWords(["realtime, unreal, surreal, quietude, really"]), {});
  const compound = await page(t, "<p>Sync your plan in real-time with real-world weather.</p>");
  assert.equal(compound.hard.bannedWords, 0);
  assert.equal(compound.counted.watchWords, 0);
  const standalone = await page(t, "<p>Your plan is real. It is truly yours.</p>");
  assert.equal(standalone.hard.bannedWords, 1);
  assert.equal(standalone.counted.watchWords, 1);
});
