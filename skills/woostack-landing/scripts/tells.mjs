// Tell detection for one built landing page. See references/ai-tells.md for the list.
import { makeStyles } from "./cascade.mjs";
import { blockSegments, checkCopy, isSkipped } from "./copy-check.mjs";
import { closest, descendants, directText, previousElement, textOf, walk } from "./html.mjs";
import { loadPage } from "./page.mjs";
import { colorsIn } from "./values.mjs";

export const DEFAULT_MAX_REVEALS = 3;
const MIN_WORDS = 20;
const STAT =
  /(?<![\w$€£¥.,])(?:\d+(?:[.,]\d+)*(?:\s?(?:%|×(?!\d)|\+)|(?:x|[kKMB]\+?)(?![\w])|\s(?:million|billion|thousand)\b)|\d{1,3}(?:,\d{3})+(?![\d,]))/g;
const CONTAINERS = new Set(
  "figure li article blockquote dd td tr section div aside header footer main dl table".split(" "),
);
// Library markers that mean a scroll reveal. Generic props such as data-reveal are only counted.
const REVEAL_ATTRS = ["data-aos", "data-sal", "data-scroll-reveal"];
const REVEAL_CLASS =
  /^(reveal|reveal-[\w-]+|fade-in|fade-up|fade-in-up|slide-up|slide-in|animate-on-scroll|scroll-reveal|aos-init|aos-animate|wow|in-view|inview|js-reveal)$/;
const MAYBE_REVEAL_ATTRS = ["data-reveal", "data-animate", "data-scroll", "data-inview"];
const ARROWS = /[→↗↘➜➔⟶›»⇢]/;
const SPARKLES = /[✨✦✧❇]/gu;
// "pulse", "ping" or "blink" as a whole word or camelCase part: not "typing" or "shipping".
const PULSE = /(?:(?:^|[^a-zA-Z])(?:[Pp]ulse|[Pp]ing|[Bb]link)|[a-z](?:Pulse|Ping|Blink))(?![a-z])/;
const MIDDOT = /(?<!·\s?)·(?!\s?·)/g;
const CALLOUT_TAGS = new Set([
  "blockquote",
  "p",
  "div",
  "aside",
  "figure",
  "section",
  "li",
  "article",
]);

const iconLike = (el, pattern) =>
  pattern.test(
    `${el.attrs.class ?? ""} ${el.attrs["data-icon"] ?? ""} ${el.attrs["data-lucide"] ?? ""}`,
  );
const short = (text) => text.replace(/\s+/g, " ").trim().slice(0, 60);

function revealKind(el, own) {
  if (REVEAL_ATTRS.some((a) => a in el.attrs) || el.classes.some((c) => REVEAL_CLASS.test(c)))
    return "hard";
  if (/(view|scroll)\(/.test(`${own["animation-timeline"] ?? ""} ${own.animation ?? ""}`))
    return "hard";
  return MAYBE_REVEAL_ATTRS.some((a) => a in el.attrs) ? "maybe" : null;
}

function isSourced(el) {
  if (closest(el, (n) => "data-source" in n.attrs)) return true;
  const container =
    closest(el, (n) => CONTAINERS.has(n.tag)) ?? closest(el, (n) => n.tag === "body");
  if (!container) return false;
  return descendants(container).some(
    (n) =>
      n.tag === "cite" ||
      "data-source" in n.attrs ||
      (n.tag === "a" && closest(n, (p) => p.tag === "sup")),
  );
}

function leftBorderPx(own) {
  for (const key of [
    "border-left",
    "border-left-width",
    "border-inline-start",
    "border-inline-start-width",
  ]) {
    const value = own[key];
    if (!value || /\bnone\b|\bhidden\b/.test(value)) continue;
    const m = /(-?[\d.]+)(px|rem|em)?/.exec(value);
    if (m) return parseFloat(m[1]) * (m[2] === "rem" || m[2] === "em" ? 16 : 1);
    const keyword = /\b(thin|medium|thick)\b/.exec(value);
    if (keyword) return { thin: 1, medium: 3, thick: 5 }[keyword[1]];
  }
  return 0;
}

const isCream = (value) =>
  colorsIn(value ?? "").some((c) => c.h >= 25 && c.h <= 65 && c.s >= 20 && c.l >= 85 && c.l < 99);

function purpleBlue(value) {
  if (!/gradient\(/.test(value ?? "")) return false;
  const colors = colorsIn(value).filter((c) => c.s >= 30);
  return (
    colors.some((c) => c.h >= 255 && c.h <= 310) && colors.some((c) => c.h >= 190 && c.h < 255)
  );
}

const glow = (value) =>
  [...String(value ?? "").matchAll(/blur\(\s*([\d.]+)px/g)].some((m) => +m[1] >= 40);

/** Analyse one built page. Returns hard and counted tells, examples, copy results and failures. */
export async function checkPage(file, options = {}) {
  const maxReveals = options.maxReveals ?? DEFAULT_MAX_REVEALS;
  if (!Number.isInteger(maxReveals) || maxReveals < 0)
    throw new TypeError("maxReveals must be a non-negative integer");
  const { tree, sheet, skipped } = await loadPage(file, { root: options.root });
  const all = descendants(tree);
  const html = all.find((n) => n.tag === "html");
  const body = all.find((n) => n.tag === "body") ?? tree;
  const { style, own, pseudo, stateRules } = makeStyles(sheet);
  const visible = (el) => !closest(el, isSkipped);
  const els = descendants(body).filter(visible);
  const svgs = descendants(body).filter((el) => el.tag === "svg" && !closest(el.parent, isSkipped));
  const examples = {};
  const note = (key, text) => {
    examples[key] ??= [];
    if (examples[key].length < 8) examples[key].push(short(text));
    return true;
  };

  // Stats and middots read whole blocks, without sample-data regions.
  const sampleFree = blockSegments(body, { skipSample: true });
  const stats = [];
  let middots = 0;
  for (const { text, el } of sampleFree) {
    for (const m of text.matchAll(STAT)) if (!isSourced(el)) stats.push(m[0].trim());
    const n = text.match(MIDDOT)?.length ?? 0;
    if (n) note("middotSeparators", text);
    middots += n;
  }
  const segments = blockSegments(body).map((s) => s.text);
  const copy = checkCopy(segments, options);
  const words = segments.join(" ").match(/[A-Za-z][A-Za-z'’-]*/g)?.length ?? 0;

  const tracked = els.filter((el) => {
    const text = directText(el);
    const s = style(el);
    const caps =
      s.transform === "uppercase" || (/[A-Z]{4}/.test(text) && text === text.toUpperCase());
    return text && caps && s.spacing > 0 && note("trackedCapitals", text);
  });
  const bold = els.filter(
    (el) =>
      (el.tag === "h1" || el.tag === "h2") &&
      textOf(el).trim() &&
      style(el).weight >= 700 &&
      note("boldDisplayHeadings", `${el.tag} ${style(el).weight}: ${textOf(el)}`),
  );
  const reveals = els.filter((el) => revealKind(el, own(el)) === "hard");
  reveals.forEach((el) => note("scrollReveals", `<${el.tag} class="${el.attrs.class ?? ""}">`));
  const maybeReveals = els.filter((el) => revealKind(el, own(el)) === "maybe");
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
  const inHero = (el) => hero && closest(el, (n) => n === hero);
  const actions = els.filter(
    (el) =>
      el.tag === "button" ||
      (el.tag === "input" && el.attrs.type === "submit") ||
      (el.tag === "a" &&
        (el.attrs.role === "button" || /btn|button|cta|action/i.test(el.attrs.class ?? ""))),
  );
  // Step badges: a lone digit in its own element, not one of a run of digit siblings
  // (rolling counters, calendars) and not in a data-tells-sample region.
  const isDigit = (el) =>
    /^[1-9]$/.test(directText(el)) && el.children.every((c) => c.type === "text");
  const digits = els.filter(
    (el) =>
      isDigit(el) &&
      !closest(el, (n) => "data-tells-sample" in n.attrs) &&
      !el.parent.children.some((c) => c !== el && c.type === "el" && /^\d$/.test(directText(c))),
  );
  const digitSet = new Set(digits.map(directText));
  let steps = 0;
  while (digitSet.has(String(steps + 1))) steps++;
  const bodyBackgrounds = [html, body]
    .filter(Boolean)
    .map((el) => `${own(el)["background-color"] ?? ""} ${own(el).background ?? ""}`);
  const boxes = els.flatMap((el) => [own(el), pseudo(el)]);
  const texts = [...walk(body)].filter(
    (n) => n.type === "text" && n.text.trim() && visible(n.parent),
  );

  const hard = {
    bannedWords: copy.bannedCount,
    middotSeparators: middots,
    unsourcedStats: stats.length,
    trackedCapitals: tracked.length,
    boldDisplayHeadings: bold.length,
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
      const prev = previousElement(el);
      const n =
        prev && !/^(h\d|img|svg|picture|video)$/.test(prev.tag) && textOf(prev).trim()
          ? textOf(prev).trim().split(/\s+/).length
          : 0;
      return n >= 1 && n <= 6;
    }).length,
    watchWords: copy.watchCount,
    sparkles:
      texts.reduce((n, t) => n + (t.text.match(SPARKLES)?.length ?? 0), 0) +
      [...els, ...svgs].filter((el) => iconLike(el, /sparkle/i)).length,
    pulsingDots: els.filter((el) =>
      PULSE.test(`${own(el)["animation-name"] ?? ""} ${own(el).animation ?? ""}`),
    ).length,
    italicHeadingWords: els.filter(
      (el) =>
        closest(el.parent, (n) => n.tag === "h1" || n.tag === "h2") &&
        (el.tag === "em" || el.tag === "i" || own(el)["font-style"] === "italic"),
    ).length,
    glowEffects:
      boxes.filter((d) => glow(d.filter) || glow(d["backdrop-filter"])).length +
      els.filter((el) => el.classes.some((c) => /^blur-(2xl|3xl)$/.test(c))).length,
    purpleBlueGradients:
      boxes.filter((d) => purpleBlue(d.background) || purpleBlue(d["background-image"])).length +
      els.filter(
        (el) =>
          el.classes.some((c) => /^(from|via|to)-(purple|violet|indigo|fuchsia)-/.test(c)) &&
          el.classes.some((c) => /^(from|via|to)-(blue|sky|cyan)-/.test(c)),
      ).length,
    creamBackground: bodyBackgrounds.some(isCream) ? 1 : 0,
    leftBorderCallouts: els.filter(
      (el) =>
        CALLOUT_TAGS.has(el.tag) && leftBorderPx(own(el)) >= (el.tag === "blockquote" ? 1 : 2),
    ).length,
    sectionNumberLabels: texts.filter((t) => /^0\d(?:\s*[./:·—–-].{0,40})?$/.test(t.text.trim()))
      .length,
    stepNumbers:
      (steps >= 2 ? steps : 0) +
      els.filter((el) => el.tag === "li" && /counter\(/.test(pseudo(el).content ?? "")).length,
    tiltOnHover:
      stateRules(els).filter((r) =>
        Object.values(r.decls).some((d) => /rotate[xy3]|perspective/i.test(d.value)),
      ).length +
      els.filter((el) => "data-tilt" in el.attrs || el.classes.some((c) => /tilt/.test(c))).length,
    heroReveals: [...reveals, ...maybeReveals].filter(inHero).length,
    possibleReveals: maybeReveals.length,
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
    examples,
    copy: { grade: copy.reading.grade, banned: copy.banned, watch: copy.watch },
    skipped,
    failures,
  };
}
