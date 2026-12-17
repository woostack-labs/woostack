#!/usr/bin/env node
// Reading-level and banned-words check for landing-page copy.
// Usage: node copy-check.mjs <page.html | copy.txt | copy.md> [--max-grade 7] [--json]
// Exit 0 passes, 1 fails, 2 usage error. No dependencies.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseHtml } from "./html.mjs";

// Standalone words only: a hyphenated compound such as "real-time" or "quiet-hours" is a
// different word, so a hyphen next to a letter on either side doesn't count as a boundary.
const standalone = (words) =>
  new RegExp(
    `(?<![\\p{L}\\p{N}_]|[\\p{L}\\p{N}][-\\u2010\\u2011])(${words})(?![\\p{L}\\p{N}_]|[-\\u2010\\u2011][\\p{L}\\p{N}])`,
    "giu",
  );
/** Filler words that fail the check. */
export const BANNED_WORDS = standalone("seamless(?:ly)?|quiet(?:ly)?|truly|genuinely");
/** Words that are often filler but sometimes the specific word ("a real conversation"): counted. */
export const WATCH_WORDS = standalone("real");
export const DEFAULT_MAX_GRADE = 7;
const MIN_WORDS_FOR_GRADE = 30;

const SKIP = new Set(
  "head script style template noscript svg code pre kbd samp math iframe canvas".split(" "),
);
const BLOCK = new Set(
  "address article aside blockquote br dd div dl dt figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr li main nav ol p section table td th tr ul button label summary details".split(
    " ",
  ),
);

/** True when an element and its subtree are excluded from copy and tell checks. */
export function isSkipped(el) {
  return (
    SKIP.has(el.tag) ||
    "hidden" in el.attrs ||
    "data-tells-ignore" in el.attrs ||
    el.classes.some((c) =>
      /^(sr-only|visually-hidden|visuallyhidden|screen-reader-text)$/.test(c),
    ) ||
    /display\s*:\s*none/i.test(el.attrs.style ?? "")
  );
}

/**
 * Visible copy as one { text, el } segment per block (headings, paragraphs, list items,
 * buttons), so a figure split across inline elements, such as <span>23</span>%, stays whole.
 * `skipSample` also leaves out sample data in product demos: `data-tells-sample` regions,
 * decorative mock-ups marked `aria-hidden="true"`, and regions labelled "Sample …".
 */
export function blockSegments(tree, { skipSample = false } = {}) {
  const segments = [];
  let buffer = "";
  let owner = tree;
  const flush = () => {
    const text = buffer.replace(/\s+/g, " ").trim();
    if (text) segments.push({ text, el: owner });
    buffer = "";
  };
  const visit = (node) => {
    for (const child of node.children) {
      if (child.type === "text") {
        buffer += child.text;
        continue;
      }
      if (isSkipped(child) || (skipSample && isSample(child))) continue;
      if (child.tag === "img" && child.attrs.alt) {
        flush();
        buffer = child.attrs.alt;
        flush();
        continue;
      }
      if (!BLOCK.has(child.tag)) {
        visit(child);
        continue;
      }
      flush();
      const previous = owner;
      owner = child;
      visit(child);
      flush();
      owner = previous;
    }
  };
  visit(tree);
  flush();
  return segments;
}

export const isSample = (el) =>
  "data-tells-sample" in el.attrs ||
  el.attrs["aria-hidden"] === "true" ||
  /^\s*(sample|example|illustrative|demo)\b/i.test(el.attrs["aria-label"] ?? "");

export const copySegments = (tree) => blockSegments(tree).map((s) => s.text);

export function syllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  return Math.max(1, (trimmed.match(/[aeiouy]{1,2}/g) ?? []).length);
}

/**
 * Flesch-Kincaid grade over sentences of three or more words. Short fragments
 * (button labels, nav links) are left out so they don't flatter the score.
 */
export function readingGrade(segments) {
  let sentences = 0;
  let words = 0;
  let syl = 0;
  for (const segment of segments) {
    for (const sentence of segment.split(/[.!?]+(?=\s|$)/)) {
      const tokens = sentence.match(/[A-Za-z][A-Za-z'’-]*/g) ?? [];
      if (tokens.length < 3) continue;
      sentences += 1;
      words += tokens.length;
      for (const t of tokens) syl += syllables(t);
    }
  }
  if (words < MIN_WORDS_FOR_GRADE) return { grade: null, words, sentences };
  const grade = 0.39 * (words / sentences) + 11.8 * (syl / words) - 15.59;
  return { grade: Math.round(grade * 10) / 10, words, sentences };
}

export function bannedWords(segments, pattern = BANNED_WORDS) {
  const found = {};
  for (const segment of segments) {
    for (const m of segment.matchAll(pattern)) {
      const word = m[1].toLowerCase();
      found[word] = (found[word] ?? 0) + 1;
    }
  }
  return found;
}

export function checkCopy(segments, { maxGrade = DEFAULT_MAX_GRADE } = {}) {
  const reading = readingGrade(segments);
  const banned = bannedWords(segments);
  const watch = bannedWords(segments, WATCH_WORDS);
  const failures = [];
  const bannedCount = Object.values(banned).reduce((a, b) => a + b, 0);
  if (bannedCount) {
    const list = Object.entries(banned)
      .map(([w, n]) => `${w} ×${n}`)
      .join(", ");
    failures.push(`banned words: ${list}`);
  }
  if (reading.grade !== null && reading.grade > maxGrade) {
    failures.push(`reading grade ${reading.grade} is above ${maxGrade}`);
  }
  const watchCount = Object.values(watch).reduce((a, b) => a + b, 0);
  return { reading, banned, bannedCount, watch, watchCount, failures };
}

export async function copyFromFile(file) {
  const raw = await readFile(file, "utf8");
  if (/\.html?$/i.test(file)) return copySegments(parseHtml(raw));
  return raw
    .split(/\n\s*\n|\n(?=\s*(?:[-*#>]|\d+\.)\s)/)
    .map((s) =>
      s
        .replace(/^[\s#>*-]+/gm, "")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter(Boolean);
}

export function parseArgs(argv, flags) {
  const options = { files: [] };
  for (let k = 0; k < argv.length; k++) {
    const arg = argv[k];
    if (arg === "--json") options.json = true;
    else if (flags.includes(arg)) {
      const value = argv[++k];
      if (value === undefined || value.startsWith("--")) throw new Error(`${arg} needs a value`);
      options[arg.slice(2).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = value;
    } else if (arg.startsWith("--")) throw new Error(`unknown option ${arg}`);
    else options.files.push(arg);
  }
  if (!options.files.length) throw new Error("no input file");
  if (options.maxGrade !== undefined) {
    if (!/^\d+(?:\.\d+)?$/.test(options.maxGrade))
      throw new Error("--max-grade needs a non-negative number");
    options.maxGrade = Number(options.maxGrade);
  }
  if (options.maxReveals !== undefined) {
    if (!/^\d+$/.test(options.maxReveals))
      throw new Error("--max-reveals needs a non-negative whole number");
    options.maxReveals = Number(options.maxReveals);
  }
  return options;
}

/** Exit 2 with usage when an input can't be read, instead of a stack trace and exit 1. */
export async function readInputs(name, files, read) {
  const results = [];
  for (const file of files) {
    try {
      results.push(await read(file));
    } catch (error) {
      if (!["ENOENT", "EISDIR", "ENOTDIR", "EACCES"].includes(error.code)) throw error;
      console.error(`${name}: cannot read ${file} (${error.code})`);
      process.exit(2);
    }
  }
  return results;
}

async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2), ["--max-grade"]);
  } catch (error) {
    console.error(
      `copy-check: ${error.message}\nusage: node copy-check.mjs <file> [--max-grade 7] [--json]`,
    );
    process.exit(2);
  }
  const results = await readInputs("copy-check", options.files, async (file) => ({
    file,
    ...checkCopy(await copyFromFile(file), options),
  }));
  const failed = results.some((r) => r.failures.length > 0);
  if (options.json) console.log(JSON.stringify(results, null, 2));
  else {
    for (const r of results) {
      console.log(
        `${path.basename(r.file)}: reading grade ${r.reading.grade ?? "n/a (under 30 words)"}, banned words ${r.bannedCount}, watch words ${r.watchCount}`,
      );
      for (const [w, n] of Object.entries(r.watch))
        console.log(`  REVIEW "${w}" ×${n}: keep it only where it is the specific word`);
      for (const f of r.failures) console.log(`  FAIL ${f}`);
    }
    console.log(failed ? "copy-check: failed" : "copy-check: passed");
  }
  process.exit(failed ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  await main();
