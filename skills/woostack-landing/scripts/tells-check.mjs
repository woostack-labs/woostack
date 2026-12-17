#!/usr/bin/env node
// Counts AI-looking tells on a built landing page and fails on the hard ones.
// Usage: node tells-check.mjs <page.html | build-dir> [more pages] [--root <build-dir>]
//        [--max-grade 7] [--max-reveals 3] [--json]
// Exit 0 passes, 1 fails, 2 usage error. No dependencies.
import { stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  checkCopy,
  copySegments,
  isSkipped,
  parseArgs,
  readInputs,
  DEFAULT_MAX_GRADE,
} from "./copy-check.mjs";
import {
  closest,
  colorsIn,
  declarationsFor,
  definedClasses,
  fontWeight,
  lengthEm,
  loadPage,
  resolveVars,
  textOf,
  walk,
} from "./page.mjs";

export const DEFAULT_MAX_REVEALS = 3;
const MIN_WORDS = 20;
const STAT =
  /(?<![\w$€£¥.,])(?:\d+(?:[.,]\d+)*(?:\s?(?:%|×(?!\d)|\+)|(?:x|[kKMB]\+?)(?![\w])|\s(?:million|billion|thousand)\b)|\d{1,3}(?:,\d{3})+(?![\d,]))/g;
const CONTAINERS = new Set(
  "figure li article blockquote dd td tr section div aside header footer main dl table".split(" "),
);
const REVEAL_ATTRS = [
  "data-aos",
  "data-sal",
  "data-reveal",
  "data-animate",
  "data-scroll",
  "data-scroll-reveal",
  "data-inview",
];
const REVEAL_CLASS =
  /^(reveal|reveal-[\w-]+|fade-in|fade-up|fade-in-up|slide-up|slide-in|animate-on-scroll|scroll-reveal|aos-init|aos-animate|wow|in-view|inview|js-reveal)$/;
const ARROWS = /[→↗↘➜➔⟶›»⇢]/;
const SPARKLES = /[✨✦✧❇]/gu;
const UA_BOLD = new Set(["h1", "h2", "h3", "h4", "h5", "h6", "b", "strong", "th"]);
const TW_WEIGHT = {
  thin: 100,
  extralight: 200,
  light: 300,
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
  black: 900,
};
const TW_TRACKING = {
  tighter: "-0.05em",
  tight: "-0.025em",
  normal: "0",
  wide: "0.025em",
  wider: "0.05em",
  widest: "0.1em",
};

/** Declarations implied by common utility classes when no loaded stylesheet defines them. */
function utilityDecls(el, defined) {
  const decls = {};
  for (const full of el.classes) {
    if (defined.has(full) || /(^|:)(hover|focus|active|group-hover|peer-hover):/.test(full))
      continue;
    const c = full.slice(full.lastIndexOf(":") + 1);
    let m;
    if (c === "uppercase") decls["text-transform"] = "uppercase";
    else if (c === "normal-case") decls["text-transform"] = "none";
    else if (c === "italic") decls["font-style"] = "italic";
    else if ((m = /^tracking-(\w+)$/.exec(c)) && TW_TRACKING[m[1]])
      decls["letter-spacing"] = TW_TRACKING[m[1]];
    else if ((m = /^tracking-\[(.+)\]$/.exec(c))) decls["letter-spacing"] = m[1];
    else if ((m = /^font-(\w+)$/.exec(c)) && TW_WEIGHT[m[1]])
      decls["font-weight"] = String(TW_WEIGHT[m[1]]);
    else if ((m = /^font-\[(\d+)\]$/.exec(c))) decls["font-weight"] = m[1];
    else if ((m = /^border-[ls](?:-(\d+))?$/.exec(c)))
      decls["border-left-width"] = `${m[1] ?? 1}px`;
    else if (c === "animate-pulse" || c === "animate-ping") decls["animation-name"] = c.slice(8);
  }
  return decls;
}

function makeStyles(sheet) {
  const defined = definedClasses(sheet);
  const own = new Map();
  const computed = new Map();
  const ownStyle = (el) => {
    if (!own.has(el)) {
      const decls = { ...utilityDecls(el, defined), ...declarationsFor(el, sheet) };
      for (const key of Object.keys(decls)) decls[key] = resolveVars(decls[key], sheet.vars);
      own.set(el, decls);
    }
    return own.get(el);
  };
  const style = (el) => {
    if (!el || el.type !== "el" || el.tag === "#root")
      return { transform: "none", spacing: 0, weight: 400 };
    if (computed.has(el)) return computed.get(el);
    const parent = style(el.parent);
    const d = ownStyle(el);
    let weight = UA_BOLD.has(el.tag)
      ? el.tag === "th" || el.tag.startsWith("h")
        ? 700
        : fontWeight("bolder", parent.weight)
      : parent.weight;
    if (d["font-weight"]) weight = fontWeight(d["font-weight"], parent.weight);
    const letter = d["letter-spacing"] ?? d["--tw-tracking"];
    const result = {
      transform:
        d["text-transform"] && d["text-transform"] !== "inherit"
          ? d["text-transform"]
          : parent.transform,
      spacing: letter !== undefined ? (lengthEm(letter) ?? parent.spacing) : parent.spacing,
      weight,
    };
    computed.set(el, result);
    return result;
  };
  return { own: ownStyle, style };
}

const directText = (el) =>
  el.children
    .filter((c) => c.type === "text")
    .map((c) => c.text)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
const visible = (node) => !closest(node.type === "el" ? node : node.parent, (n) => isSkipped(n));
const descendants = (el) => [...walk(el)].filter((n) => n.type === "el");
const iconLike = (el, pattern) =>
  pattern.test(
    `${el.attrs.class ?? ""} ${el.attrs["data-icon"] ?? ""} ${el.attrs["data-lucide"] ?? ""}`,
  );

function isReveal(el, d) {
  if (REVEAL_ATTRS.some((a) => a in el.attrs)) return true;
  if (el.classes.some((c) => REVEAL_CLASS.test(c))) return true;
  return /(view|scroll)\(/.test(`${d["animation-timeline"] ?? ""} ${d.animation ?? ""}`);
}

function isSourced(textParent) {
  if (closest(textParent, (n) => "data-source" in n.attrs)) return true;
  const container =
    closest(textParent, (n) => CONTAINERS.has(n.tag)) ??
    closest(textParent, (n) => n.tag === "body");
  if (!container) return false;
  return descendants(container).some(
    (n) =>
      n.tag === "cite" ||
      "data-source" in n.attrs ||
      (n.tag === "a" && closest(n, (p) => p.tag === "sup")),
  );
}

function gradientCount(values) {
  let count = 0;
  for (const value of values) {
    if (!/gradient\(/.test(value)) continue;
    const colors = colorsIn(value).filter((c) => c.s >= 30);
    if (colors.some((c) => c.h >= 255 && c.h <= 310) && colors.some((c) => c.h >= 190 && c.h < 255))
      count++;
  }
  return count;
}

/** Analyse one built page. Returns counts, hard failures and the copy result. */
export async function checkPage(file, options = {}) {
  const maxReveals = options.maxReveals ?? DEFAULT_MAX_REVEALS;
  if (!Number.isInteger(maxReveals) || maxReveals < 0)
    throw new TypeError("maxReveals must be a non-negative integer");
  const { tree, sheet, skipped } = await loadPage(file, { root: options.root });
  const body = descendants(tree).find((n) => n.tag === "body") ?? tree;
  const { own, style } = makeStyles(sheet);
  const els = descendants(body).filter(visible);
  const texts = [...walk(body)].filter((n) => n.type === "text" && n.text.trim() && visible(n));
  const h1 = els.find((el) => el.tag === "h1");
  const hero =
    h1 &&
    closest(
      h1,
      (n) =>
        n.tag === "section" ||
        n.tag === "header" ||
        /hero/i.test(`${n.attrs.class ?? ""} ${n.attrs.id ?? ""}`),
    );
  const ruleValues = sheet.rules.flatMap((r) =>
    Object.values(r.decls).map((v) => resolveVars(v, sheet.vars)),
  );
  const inlineValues = els.map((el) => resolveVars(el.attrs.style ?? "", sheet.vars));

  const stats = [];
  for (const node of texts) {
    if (closest(node.parent, (n) => n.tag === "time")) continue;
    for (const m of node.text.matchAll(STAT)) if (!isSourced(node.parent)) stats.push(m[0].trim());
  }
  const reveals = els.filter((el) => isReveal(el, own(el)));
  const actions = els.filter(
    (el) =>
      el.tag === "button" ||
      (el.tag === "input" && el.attrs.type === "submit") ||
      (el.tag === "a" &&
        (el.attrs.role === "button" || /btn|button|cta|action/i.test(el.attrs.class ?? ""))),
  );
  const segments = copySegments(body);
  const copy = checkCopy(segments, options);
  const words = segments.join(" ").match(/[A-Za-z][A-Za-z'’-]*/g)?.length ?? 0;

  const hard = {
    bannedWords: copy.bannedCount,
    middotSeparators: texts.reduce((n, t) => n + (t.text.match(/·/g)?.length ?? 0), 0),
    unsourcedStats: stats.length,
    trackedCapitals: els.filter((el) => {
      const text = directText(el);
      const caps =
        style(el).transform === "uppercase" ||
        (/[A-Z]{4}/.test(text) && text === text.toUpperCase());
      return text && caps && style(el).spacing > 0;
    }).length,
    boldDisplayHeadings: els.filter(
      (el) => (el.tag === "h1" || el.tag === "h2") && textOf(el).trim() && style(el).weight >= 700,
    ).length,
    scrollReveals: reveals.length,
  };
  const counted = {
    actions: actions.length,
    actionTargets: new Set(actions.map((a) => a.attrs.href ?? `button:${textOf(a).trim()}`)).size,
    arrowActions: actions.filter(
      (a) =>
        ARROWS.test(textOf(a)) || descendants(a).some((d) => iconLike(d, /arrow|chevron-right/i)),
    ).length,
    labelsAboveHeadings: els.filter((el) => {
      if (el.tag !== "h1" && el.tag !== "h2") return false;
      const siblings = el.parent.children.filter((c) => c.type === "el");
      const prev = siblings[siblings.indexOf(el) - 1];
      const n =
        prev && !/^(h\d|img|svg|picture|video)$/.test(prev.tag)
          ? textOf(prev).trim().split(/\s+/).length
          : 0;
      return n >= 1 && n <= 6 && textOf(prev).trim() !== "";
    }).length,
    sparkles:
      texts.reduce((n, t) => n + (t.text.match(SPARKLES)?.length ?? 0), 0) +
      els.filter((el) => iconLike(el, /sparkle/i)).length,
    pulsingDots: els.filter((el) =>
      /pulse|ping|blink/i.test(`${own(el)["animation-name"] ?? ""} ${own(el).animation ?? ""}`),
    ).length,
    italicHeadingWords: els.filter(
      (el) =>
        closest(el.parent, (n) => n.tag === "h1" || n.tag === "h2") &&
        (el.tag === "em" || el.tag === "i" || own(el)["font-style"] === "italic"),
    ).length,
    glowEffects:
      [...ruleValues, ...inlineValues].filter((v) =>
        [...v.matchAll(/blur\(\s*([\d.]+)px/g)].some((m) => +m[1] >= 40),
      ).length + els.filter((el) => el.classes.some((c) => /^blur-(2xl|3xl)$/.test(c))).length,
    purpleBlueGradients:
      gradientCount([...ruleValues, ...inlineValues]) +
      els.filter(
        (el) =>
          el.classes.some((c) => /^(from|via|to)-(purple|violet|indigo|fuchsia)-/.test(c)) &&
          el.classes.some((c) => /^(from|via|to)-(blue|sky|cyan)-/.test(c)),
      ).length,
    creamBackground:
      sheet.rules.filter(
        (r) =>
          r.selectors.some((s) => s.root) &&
          colorsIn(
            resolveVars(
              `${r.decls["background-color"] ?? ""} ${r.decls.background ?? ""}`,
              sheet.vars,
            ),
          ).some((c) => c.h >= 25 && c.h <= 65 && c.s >= 20 && c.l >= 85 && c.l < 99),
      ).length > 0
        ? 1
        : 0,
    leftBorderQuotes: els.filter(
      (el) =>
        el.tag === "blockquote" &&
        [
          own(el)["border-left"],
          own(el)["border-left-width"],
          own(el)["border-inline-start"],
          own(el)["border-inline-start-width"],
        ].some((v) => v && /[1-9]/.test(v)),
    ).length,
    sectionNumberLabels: texts.filter((t) => /^0\d(?:\s*[./:·—–-].{0,40})?$/.test(t.text.trim()))
      .length,
    tiltOnHover:
      sheet.rules.filter(
        (r) =>
          r.selectors.some((s) => s.state) &&
          /rotate[xy3]|perspective/i.test(`${r.decls.transform ?? ""} ${r.decls.rotate ?? ""}`),
      ).length +
      els.filter((el) => "data-tilt" in el.attrs || el.classes.some((c) => /tilt/.test(c))).length,
    heroReveals: hero
      ? reveals.filter((el) => el === hero || closest(el, (n) => n === hero)).length
      : 0,
  };

  const failures = [];
  if (words < MIN_WORDS)
    failures.push(
      `only ${words} words of visible text; check the prerendered page, not a client-rendered shell`,
    );
  for (const key of [
    "bannedWords",
    "middotSeparators",
    "unsourcedStats",
    "trackedCapitals",
    "boldDisplayHeadings",
  ]) {
    if (hard[key] > 0) failures.push(`${key}: ${hard[key]}`);
  }
  if (hard.scrollReveals > maxReveals)
    failures.push(`scrollReveals: ${hard.scrollReveals} (limit ${maxReveals})`);
  for (const f of copy.failures) if (!f.startsWith("banned words")) failures.push(f);
  return {
    file,
    hard,
    counted,
    stats,
    copy: { grade: copy.reading.grade, banned: copy.banned },
    skipped,
    failures,
  };
}

export function formatReport(result) {
  const lines = [
    `tells-check: ${result.file}`,
    "Hard tells (any fails, scroll reveals fail above the limit):",
  ];
  for (const [key, value] of Object.entries(result.hard))
    lines.push(`  ${key.padEnd(22)} ${value}`);
  if (result.stats.length)
    lines.push(`  unsourced: ${result.stats.map((s) => JSON.stringify(s)).join(", ")}`);
  lines.push(`  ${"readingGrade".padEnd(22)} ${result.copy.grade ?? "n/a (under 30 words)"}`);
  lines.push("Counted tells (review against the checklist):");
  for (const [key, value] of Object.entries(result.counted))
    lines.push(`  ${key.padEnd(22)} ${value}`);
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
