// Dependency-free reading of a built HTML page and its local stylesheets.
// It approximates the cascade (no layout, no ancestor matching) and is meant for
// counting landing-page tells, not for rendering.
import { readFile } from "node:fs/promises";
import path from "node:path";

const VOID = new Set(
  "area base br col embed hr img input link meta param source track wbr".split(" "),
);
const RAW_TEXT = new Set(["script", "style", "textarea", "title"]);
const CLOSES_P = new Set(
  "address article aside blockquote div dl fieldset figure footer form h1 h2 h3 h4 h5 h6 header hr main nav ol p pre section table ul".split(
    " ",
  ),
);
const ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  middot: "·",
  bull: "•",
  rarr: "→",
  larr: "←",
  raquo: "»",
  rsaquo: "›",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  times: "×",
  copy: "©",
};

export function decodeEntities(text) {
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, name) => {
    if (name[0] === "#") {
      const code =
        name[1] === "x" || name[1] === "X" ? parseInt(name.slice(2), 16) : +name.slice(1);
      return Number.isFinite(code) ? String.fromCodePoint(code) : whole;
    }
    return ENTITIES[name.toLowerCase()] ?? whole;
  });
}

const TAG =
  /<([a-zA-Z][^\s/>]*)((?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>/y;
const ATTR = /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function element(tag, attrs, parent) {
  const classes = (attrs.class ?? "").split(/\s+/).filter(Boolean);
  return { type: "el", tag, attrs, classes, parent, children: [] };
}

/** Parse HTML into a small tree of { type: "el" | "text" } nodes. */
export function parseHtml(html) {
  const root = element("#root", {}, null);
  let current = root;
  let i = 0;
  const push = (node) => current.children.push(node);
  const close = (tag) => {
    for (let n = current; n && n !== root; n = n.parent) {
      if (n.tag === tag) {
        current = n.parent;
        return;
      }
    }
  };
  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt === -1) {
      push({ type: "text", text: decodeEntities(html.slice(i)), parent: current });
      break;
    }
    if (lt > i) push({ type: "text", text: decodeEntities(html.slice(i, lt)), parent: current });
    i = lt;
    if (html.startsWith("<!--", i)) {
      const end = html.indexOf("-->", i + 4);
      i = end === -1 ? html.length : end + 3;
      continue;
    }
    if (html[i + 1] === "!" || html[i + 1] === "?") {
      const end = html.indexOf(">", i);
      i = end === -1 ? html.length : end + 1;
      continue;
    }
    const closing = /^<\/([a-zA-Z][^\s>]*)\s*>/.exec(html.slice(i, i + 200));
    if (closing) {
      close(closing[1].toLowerCase());
      i += closing[0].length;
      continue;
    }
    TAG.lastIndex = i;
    const open = TAG.exec(html);
    if (!open) {
      push({ type: "text", text: "<", parent: current });
      i += 1;
      continue;
    }
    i = TAG.lastIndex;
    const tag = open[1].toLowerCase();
    const attrs = {};
    for (const [, name, dq, sq, bare] of open[2].matchAll(ATTR)) {
      attrs[name.toLowerCase()] = decodeEntities(dq ?? sq ?? bare ?? "");
    }
    if (tag === "li" && current.tag === "li") current = current.parent;
    if (CLOSES_P.has(tag) && current.tag === "p") current = current.parent;
    const node = element(tag, attrs, current);
    push(node);
    if (RAW_TEXT.has(tag)) {
      const end = html.toLowerCase().indexOf(`</${tag}`, i);
      const stop = end === -1 ? html.length : end;
      const raw = html.slice(i, stop);
      node.children.push({
        type: "text",
        text: tag === "title" ? decodeEntities(raw) : raw,
        parent: node,
      });
      const gt = html.indexOf(">", stop);
      i = gt === -1 ? html.length : gt + 1;
    } else if (!VOID.has(tag) && !open[3]) {
      current = node;
    }
  }
  return root;
}

export function* walk(node) {
  for (const child of node.children) {
    yield child;
    if (child.type === "el") yield* walk(child);
  }
}

export function textOf(node) {
  if (node.type === "text") return node.text;
  return node.children.map(textOf).join(node.tag === "br" ? " " : "");
}

export function closest(node, test) {
  for (let n = node; n; n = n.parent) if (n.type === "el" && test(n)) return n;
  return null;
}

// ---- CSS -----------------------------------------------------------------

function splitTopLevel(text, separator) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let k = 0; k < text.length; k++) {
    const c = text[k];
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === separator && depth === 0) {
      parts.push(text.slice(start, k));
      start = k + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((p) => p.trim()).filter(Boolean);
}

export function parseDeclarations(text) {
  const decls = {};
  for (const part of splitTopLevel(text, ";")) {
    const colon = part.indexOf(":");
    if (colon === -1) continue;
    const prop = part.slice(0, colon).trim().toLowerCase();
    decls[prop] = part
      .slice(colon + 1)
      .replace(/!important\s*$/i, "")
      .trim();
  }
  return decls;
}

function unescapeIdent(text) {
  return text.replace(/\\(.)/g, "$1");
}

function parseSelector(raw) {
  const unwrapped = raw.replace(/:(?:where|is)\(([^()]*)\)/g, "$1");
  const compounds = splitTopLevel(unwrapped.replace(/\s*([>+~])\s*/g, " "), " ");
  const last = compounds.at(-1) ?? "";
  const tag = /^([a-zA-Z][\w-]*|\*)/.exec(last)?.[1]?.toLowerCase() ?? null;
  const classes = [...last.matchAll(/\.((?:\\.|[\w-])+)/g)].map((m) => unescapeIdent(m[1]));
  const ids = [...last.matchAll(/#((?:\\.|[\w-])+)/g)].map((m) => unescapeIdent(m[1]));
  return {
    raw,
    tag: tag === "*" ? null : tag,
    classes,
    ids,
    root: /^(?::root|html|body)$/.test(last.trim()),
    state: /:(hover|focus|active|focus-visible|focus-within)\b/.test(raw),
    pseudoElement: /::?(before|after|placeholder|marker|selection)\b/.test(last),
    tier: classes.length || ids.length || /[[:]/.test(last) ? 1 : 0,
  };
}

/** Parse stylesheet text into ordered rules, custom properties and keyframe names. */
export function parseCss(css, sheet = { rules: [], vars: {}, keyframes: [] }) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of clean.matchAll(/@keyframes\s+([\w-]+)/g)) sheet.keyframes.push(m[1]);
  for (const m of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectorText = m[1].trim();
    if (!selectorText || selectorText.startsWith("@") || /^(from|to|[\d.]+%)/.test(selectorText))
      continue;
    const decls = parseDeclarations(m[2]);
    for (const [prop, value] of Object.entries(decls)) {
      if (prop.startsWith("--")) sheet.vars[prop] = value;
    }
    sheet.rules.push({
      order: sheet.rules.length,
      selectors: splitTopLevel(selectorText, ",").map(parseSelector),
      decls,
    });
  }
  return sheet;
}

export function resolveVars(value, vars, depth = 0) {
  if (typeof value !== "string" || depth > 8) return value;
  return value.replace(
    /var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\)[^()]*)*))?\)/g,
    (_, name, fallback) => resolveVars(vars[name] ?? fallback ?? "", vars, depth + 1),
  );
}

export function selectorMatches(selector, el) {
  if (selector.pseudoElement) return false;
  if (selector.tag && selector.tag !== el.tag) return false;
  if (!selector.tag && !selector.classes.length && !selector.ids.length) return false;
  if (selector.ids.some((id) => el.attrs.id !== id)) return false;
  return selector.classes.every((c) => el.classes.includes(c));
}

/** Declarations applying to an element, lowest priority first (type, class, inline). */
export function declarationsFor(el, sheet, { state = false } = {}) {
  const matched = [];
  for (const rule of sheet.rules) {
    for (const selector of rule.selectors) {
      if (selector.state !== state || !selectorMatches(selector, el)) continue;
      matched.push({ tier: selector.tier, order: rule.order, decls: rule.decls });
      break;
    }
  }
  matched.sort((a, b) => a.tier - b.tier || a.order - b.order);
  const out = {};
  for (const { decls } of matched) Object.assign(out, decls);
  if (!state && el.attrs.style) Object.assign(out, parseDeclarations(el.attrs.style));
  return out;
}

export function definedClasses(sheet) {
  const names = new Set();
  for (const rule of sheet.rules)
    for (const s of rule.selectors) s.classes.forEach((c) => names.add(c));
  return names;
}

/** Load a built page: tree plus its inline and local linked stylesheets. */
export async function loadPage(file, { root } = {}) {
  const html = await readFile(file, "utf8");
  const tree = parseHtml(html);
  const base = path.dirname(file);
  const siteRoot = root ?? base;
  const sheet = { rules: [], vars: {}, keyframes: [] };
  const skipped = [];
  for (const node of walk(tree)) {
    if (node.type !== "el") continue;
    if (node.tag === "style") parseCss(textOf(node), sheet);
    const rel = (node.attrs.rel ?? "").toLowerCase().split(/\s+/);
    if (node.tag === "link" && rel.includes("stylesheet") && node.attrs.href) {
      const href = node.attrs.href.split(/[?#]/)[0];
      if (/^(https?:)?\/\//i.test(href) || href.startsWith("data:")) {
        skipped.push(node.attrs.href);
        continue;
      }
      const target = href.startsWith("/") ? path.join(siteRoot, href) : path.join(base, href);
      try {
        parseCss(await readFile(target, "utf8"), sheet);
      } catch {
        skipped.push(node.attrs.href);
      }
    }
  }
  return { tree, sheet, skipped };
}

// ---- Values --------------------------------------------------------------

const NAMED = {
  white: "#fff",
  black: "#000",
  purple: "#800080",
  violet: "#ee82ee",
  indigo: "#4b0082",
  blue: "#00f",
  beige: "#f5f5dc",
  ivory: "#fffff0",
  linen: "#faf0e6",
  cornsilk: "#fff8dc",
  oldlace: "#fdf5e6",
  wheat: "#f5deb3",
  antiquewhite: "#faebd7",
  floralwhite: "#fffaf0",
  navajowhite: "#ffdead",
  blanchedalmond: "#ffebcd",
  bisque: "#ffe4c4",
  papayawhip: "#ffefd5",
};

/** Every colour in a CSS value as { h, s, l } (hex, rgb(), hsl() and a few names). */
export function colorsIn(value) {
  const out = [];
  const text = String(value)
    .toLowerCase()
    .replace(/\b[a-z]+\b/g, (w) => NAMED[w] ?? w);
  for (const m of text.matchAll(/#([\da-f]{3,8})\b|rgba?\(([^)]*)\)|hsla?\(([^)]*)\)/g)) {
    let rgb;
    if (m[1]) {
      const hex =
        m[1].length <= 4
          ? m[1]
              .slice(0, 3)
              .split("")
              .map((c) => c + c)
              .join("")
          : m[1].slice(0, 6);
      rgb = [0, 2, 4].map((k) => parseInt(hex.slice(k, k + 2), 16));
    } else if (m[2]) {
      rgb = m[2]
        .split(/[\s,/]+/)
        .slice(0, 3)
        .map((v) => (v.endsWith("%") ? parseFloat(v) * 2.55 : parseFloat(v)));
    } else {
      const [h, s, l] = m[3].split(/[\s,/]+/).map((v) => parseFloat(v));
      out.push({ h: ((h % 360) + 360) % 360, s, l });
      continue;
    }
    if (rgb.some((v) => !Number.isFinite(v))) continue;
    const [r, g, b] = rgb.map((v) => v / 255);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const d = max - min;
    let h = 0;
    if (d) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
    }
    out.push({
      h: (h * 60 + 360) % 360,
      s: d ? (d / (1 - Math.abs(2 * l - 1))) * 100 : 0,
      l: l * 100,
    });
  }
  return out;
}

/** Length in em (px assumes a 16px font); null when unknown. */
export function lengthEm(value) {
  const m = /^\s*(-?[\d.]+)(em|rem|px|ch)?\s*$/.exec(String(value));
  if (!m) return String(value).trim() === "normal" ? 0 : null;
  const n = parseFloat(m[1]);
  return m[2] === "px" ? n / 16 : n;
}

export function fontWeight(value, inherited = 400) {
  const v = String(value ?? "").trim();
  if (!v || v === "inherit" || v === "unset") return inherited;
  if (v === "normal" || v === "initial") return 400;
  if (v === "bold") return 700;
  if (v === "bolder") return inherited < 400 ? 400 : inherited < 600 ? 700 : 900;
  if (v === "lighter") return inherited > 700 ? 700 : inherited > 500 ? 400 : 100;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : inherited;
}
