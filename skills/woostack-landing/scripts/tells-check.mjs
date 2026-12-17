#!/usr/bin/env node
// Counts AI-looking tells on a built landing page and fails on the hard ones.
// Usage: node tells-check.mjs <page.html | build-dir> [more pages] [--root <build-dir>]
//        [--max-grade 7] [--max-reveals 3] [--json]
// Exit 0 passes, 1 fails, 2 usage error. No dependencies.
import { stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, readInputs, DEFAULT_MAX_GRADE } from "./copy-check.mjs";
import { checkPage } from "./tells.mjs";

export { checkPage, DEFAULT_MAX_REVEALS } from "./tells.mjs";

export function formatReport(result) {
  const lines = [
    `tells-check: ${result.file}`,
    "Hard tells (any fails, scroll reveals fail above the limit):",
  ];
  for (const [key, value] of Object.entries(result.hard))
    lines.push(`  ${key.padEnd(22)} ${value}`);
  if (result.stats.length)
    lines.push(`  unsourced: ${result.stats.map((s) => JSON.stringify(s)).join(", ")}`);
  const examples = (group) => {
    for (const [key, list] of Object.entries(result.examples))
      if (key in group)
        lines.push(`  ${key} e.g.: ${list.map((s) => JSON.stringify(s)).join(", ")}`);
  };
  examples(result.hard);
  lines.push(`  ${"readingGrade".padEnd(22)} ${result.copy.grade ?? "n/a (under 30 words)"}`);
  lines.push("Counted tells (review against the checklist):");
  for (const [key, value] of Object.entries(result.counted))
    lines.push(`  ${key.padEnd(22)} ${value}`);
  examples(result.counted);
  if (result.skipped.length)
    lines.push(`Not loaded (remote or missing stylesheets): ${result.skipped.join(", ")}`);
  for (const f of result.failures) lines.push(`FAIL ${f}`);
  lines.push(result.failures.length ? "Result: failed" : "Result: passed");
  return lines.join("\n");
}

async function resolveInput(input) {
  const info = await stat(input);
  return info.isDirectory()
    ? { file: path.join(input, "index.html"), root: input }
    : { file: input };
}

async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2), ["--root", "--max-grade", "--max-reveals"]);
    if (options.maxGrade === undefined) options.maxGrade = DEFAULT_MAX_GRADE;
  } catch (error) {
    console.error(
      `tells-check: ${error.message}\nusage: node tells-check.mjs <page.html | dir> [--root dir] [--max-grade 7] [--max-reveals 3] [--json]`,
    );
    process.exit(2);
  }
  const results = await readInputs("tells-check", options.files, async (input) => {
    const { file, root } = await resolveInput(input);
    return checkPage(file, { ...options, root: options.root ?? root });
  });
  console.log(
    options.json ? JSON.stringify(results, null, 2) : results.map(formatReport).join("\n\n"),
  );
  process.exit(results.some((r) => r.failures.length) ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  await main();
