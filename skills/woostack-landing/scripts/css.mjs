// Dependency-free stylesheet reading for the landing checks. It parses rules inside
// @media, @supports and @layer blocks, CSS nesting, and full selectors (descendant,
// child and sibling combinators, attributes, :is/:where/:not), evaluated for a light,
// full-motion 1280 x 800 screen.
import { codePoint, isEl } from "./html.mjs";

export const VIEWPORT = { width: 1280, height: 800 };
const UNLAYERED = 1e6;
const STATE = new Set(["hover", "focus", "active", "focus-visible", "focus-within"]);
const PSEUDO_ELEMENTS = new Set([
  "before",
  "after",
  "placeholder",
  "marker",
  "selection",
  "first-line",
  "first-letter",
  "backdrop",
  "file-selector-button",
]);

export const newSheet = () => ({ rules: [], keyframes: [], layers: [] });

/** Index of the first `;`, `{` or `}` at depth 0 from `start`, skipping strings and parentheses. */
function scan(text, start) {
  let depth = 0;
  for (let k = start; k < text.length; k++) {
    const c = text[k];
    if (c === '"' || c === "'") {
      const end = text.indexOf(c, k + 1);
      k = end === -1 ? text.length : end;
    } else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (depth <= 0 && (c === ";" || c === "{" || c === "}")) return k;
  }
  return text.length;
}

function matchingBrace(text, open) {
  let depth = 0;
  for (let k = open; k < text.length; k++) {
    const c = text[k];
    if (c === '"' || c === "'") {
      const end = text.indexOf(c, k + 1);
      k = end === -1 ? text.length : end;
    } else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return k;
  }
  return text.length;
}

export function splitTopLevel(text, separator) {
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
    const prop = part.slice(0, colon).trim();
    const value = part.slice(colon + 1).trim();
    const important = /!\s*important\s*$/i.test(value);
    decls[prop.startsWith("--") ? prop : prop.toLowerCase()] = {
      value: value.replace(/!\s*important\s*$/i, "").trim(),
      important,
    };
  }
  return decls;
}

// ---- Media queries -------------------------------------------------------

const px = (value) => {
  const m = /^(-?[\d.]+)(px|rem|em)?$/.exec(value.trim());
  return m ? parseFloat(m[1]) * (m[2] === "rem" || m[2] === "em" ? 16 : 1) : NaN;
};
const compare = (a, op, b) =>
  op === "<" ? a < b : op === "<=" ? a <= b : op === ">" ? a > b : a >= b;
const flip = { "<": ">", "<=": ">=", ">": "<", ">=": "<=" };

function feature(text) {
  const f = text.trim().toLowerCase();
  let m = /^(min|max)-(width|height)\s*:\s*(.+)$/.exec(f);
  if (m) return compare(VIEWPORT[m[2]], m[1] === "min" ? ">=" : "<=", px(m[3]));
  m = /^(?:([\d.]+\w*)\s*(<=|<|>=|>)\s*)?(width|height)(?:\s*(<=|<|>=|>)\s*([\d.]+\w*))?$/.exec(f);
  if (m && (m[1] || m[5])) {
    const size = VIEWPORT[m[3]];
    return (
      (!m[1] || compare(size, flip[m[2]], px(m[1]))) && (!m[5] || compare(size, m[4], px(m[5])))
    );
  }
  m = /^([\w-]+)\s*:\s*(.+)$/.exec(f);
  if (!m) return true;
  if (m[1] === "prefers-color-scheme") return m[2] === "light";
  if (m[1] === "prefers-reduced-motion") return m[2] === "no-preference";
  if (["prefers-contrast", "forced-colors", "prefers-reduced-transparency"].includes(m[1]))
    return m[2] === "no-preference" || m[2] === "none";
  return true;
}

/** Whether a media query list applies to the default screen. */
export function mediaMatches(query) {
  return splitTopLevel(query, ",").some((one) => {
    let q = one
      .trim()
      .toLowerCase()
      .replace(/^only\s+/, "");
    const negate = q.startsWith("not ");
    if (negate) q = q.slice(4);
    const result = q.split(/\s+and\s+/).every((part) => {
      const p = part.trim();
      if (p.startsWith("(")) return feature(p.slice(1, -1));
      return p !== "print" && p !== "speech";
    });
    return negate ? !result : result;
  });
}

// ---- Rules ---------------------------------------------------------------

function layerRank(sheet, name) {
  if (name === null) return UNLAYERED;
  if (!sheet.layers.includes(name)) sheet.layers.push(name);
  return sheet.layers.indexOf(name);
}

function addRule(sheet, selectorText, declText, layer) {
  const decls = parseDeclarations(declText);
  if (!Object.keys(decls).length) return;
  sheet.rules.push({
    order: sheet.rules.length,
    layer: layerRank(sheet, layer),
    selectors: parseSelectorList(selectorText),
    decls,
  });
}

function nest(parent, child) {
  if (!parent) return child;
  return splitTopLevel(child, ",")
    .map((c) => (c.includes("&") ? c.replaceAll("&", `:is(${parent})`) : `:is(${parent}) ${c}`))
    .join(", ");
}

function parseBlock(sheet, text, layer, parent) {
  const nested = [];
  let decls = "";
  let i = 0;
  while (i < text.length) {
    const k = scan(text, i);
    if (text[k] !== "{") {
      decls += `${text.slice(i, k)};`;
      i = k + 1;
      continue;
    }
    const end = matchingBrace(text, k);
    nested.push([text.slice(i, k).trim(), text.slice(k + 1, end)]);
    i = end + 1;
  }
  if (parent) addRule(sheet, parent, decls, layer);
  else
    for (const m of decls.matchAll(/@layer\s+([^;{]+);/g)) {
      for (const name of splitTopLevel(m[1], ",")) layerRank(sheet, name);
    }
  for (const [prelude, body] of nested) {
    const at = /^@([\w-]+)\s*(.*)$/s.exec(prelude);
    if (!at) parseBlock(sheet, body, layer, nest(parent, prelude));
    else if (at[1] === "media") {
      if (mediaMatches(at[2])) parseBlock(sheet, body, layer, parent);
    } else if (at[1] === "layer") {
      const name = at[2].trim() || `#anon${sheet.layers.length}`;
      parseBlock(sheet, body, layer ? `${layer}.${name}` : name, parent);
    } else if (["supports", "container", "scope", "document", "starting-style"].includes(at[1])) {
      parseBlock(sheet, body, layer, parent);
    } else if (at[1].endsWith("keyframes")) sheet.keyframes.push(at[2].trim());
  }
}

/** Parse stylesheet text into ordered rules with layer ranks and keyframe names. */
export function parseCss(css, sheet = newSheet()) {
  parseBlock(sheet, css.replace(/\/\*[\s\S]*?\*\//g, ""), null, null);
  return sheet;
}

// ---- Selectors -----------------------------------------------------------

// A hex escape takes up to six digits and one following whitespace, which is part of it.
const ESCAPE = /^\\(?:[0-9a-f]{1,6}\s?|[^])/i;
const IDENT = /^-?(?:\\[0-9a-f]{1,6}\s?|\\.|[\w-]|[\u0080-\uffff])+/i;
/** Resolve CSS escapes: hex escapes become code points (invalid ones U+FFFD), others the character. */
export const unescape = (text) =>
  text.replace(/\\([0-9a-f]{1,6}\s?|.)/gi, (_, c) =>
    /^[0-9a-f]/i.test(c) ? codePoint(parseInt(c, 16)) : c,
  );

function parseCompound(text) {
  const c = { tag: null, classes: [], ids: [], attrs: [], pseudos: [], pseudoElement: null };
  let s = text;
  const ident = () => {
    const m = IDENT.exec(s);
    s = s.slice(m ? m[0].length : 1);
    return m ? unescape(m[0]) : "";
  };
  if (s[0] === "*") s = s.slice(1);
  else if (IDENT.test(s)) c.tag = ident().toLowerCase();
  while (s.length) {
    const ch = s[0];
    if (ch === "." || ch === "#") {
      s = s.slice(1);
      (ch === "." ? c.classes : c.ids).push(ident());
    } else if (ch === "[") {
      const end = scanBracket(s);
      const m =
        /^\[\s*([^\s~|^$*=\]]+)\s*(?:([~|^$*]?=)\s*("[^"]*"|'[^']*'|[^\s\]]+)\s*(i|s)?)?\s*\]$/i.exec(
          s.slice(0, end + 1),
        );
      if (m)
        c.attrs.push({
          name: unescape(m[1]).toLowerCase(),
          op: m[2],
          value: m[3]?.replace(/^["']|["']$/g, ""),
          ci: m[4] === "i",
        });
      s = s.slice(end + 1);
    } else if (ch === ":") {
      const double = s[1] === ":";
      s = s.slice(double ? 2 : 1);
      const name = ident().toLowerCase();
      let arg = null;
      if (s[0] === "(") {
        const end = scanBracket(s);
        arg = s.slice(1, end);
        s = s.slice(end + 1);
      }
      if (double || PSEUDO_ELEMENTS.has(name)) c.pseudoElement = name;
      else
        c.pseudos.push({
          name,
          arg,
          list: /^(is|where|not|matches|-webkit-any|has)$/.test(name)
            ? parseSelectorList(arg ?? "")
            : null,
        });
    } else s = s.slice(1);
  }
  return c;
}

function scanBracket(s) {
  const open = s[0];
  const close = open === "(" ? ")" : "]";
  let depth = 0;
  for (let k = 0; k < s.length; k++) {
    if (s[k] === open) depth++;
    else if (s[k] === close && --depth === 0) return k;
  }
  return s.length - 1;
}

function specificity(c) {
  let a = c.ids.length;
  let b = c.classes.length + c.attrs.length;
  let d = (c.tag ? 1 : 0) + (c.pseudoElement ? 1 : 0);
  for (const p of c.pseudos) {
    if (p.name === "where") continue;
    if (p.list) {
      const best = Math.max(0, ...p.list.map((s) => s.specificity));
      a += Math.floor(best / 10000);
      b += Math.floor(best / 100) % 100;
      d += best % 100;
    } else b++;
  }
  return a * 10000 + b * 100 + d;
}

/** Parse one complex selector into compounds joined by combinators (right-most last). */
export function parseSelector(raw) {
  const parts = [];
  let combinator = null;
  let k = 0;
  let start = 0;
  const flush = (end) => {
    const text = raw.slice(start, end).trim();
    if (text)
      parts.push({
        compound: parseCompound(text),
        combinator: parts.length ? (combinator ?? " ") : null,
      });
    combinator = null;
  };
  while (k < raw.length) {
    const ch = raw[k];
    if (ch === "(" || ch === "[") k += scanBracket(raw.slice(k)) + 1;
    else if (ch === "\\") k += ESCAPE.exec(raw.slice(k))?.[0].length ?? 1;
    else if (/[\s>+~]/.test(ch)) {
      flush(k);
      while (k < raw.length && /[\s>+~]/.test(raw[k])) {
        if (raw[k] !== " " && !/\s/.test(raw[k])) combinator = raw[k];
        k++;
      }
      start = k;
    } else k++;
  }
  flush(raw.length);
  const last = parts.at(-1)?.compound;
  const all = parts.map((p) => p.compound);
  return {
    raw,
    parts,
    specificity: all.reduce((sum, c) => sum + specificity(c), 0),
    state: all.some((c) =>
      c.pseudos.some((p) => STATE.has(p.name) || p.list?.some((s) => s.state)),
    ),
    pseudoElement: last?.pseudoElement ?? null,
    key: last
      ? last.ids[0]
        ? `#${last.ids[0]}`
        : last.classes[0]
          ? `.${last.classes[0]}`
          : (last.tag ?? "*")
      : "*",
  };
}

export const parseSelectorList = (text) => splitTopLevel(text, ",").map(parseSelector);

function elementSiblings(el) {
  return el.parent ? el.parent.children.filter((c) => c.type === "el") : [];
}

function attrMatches(a, el) {
  const actual = el.attrs[a.name];
  if (actual === undefined) return false;
  if (!a.op) return true;
  const [v, x] = a.ci ? [actual.toLowerCase(), a.value.toLowerCase()] : [actual, a.value];
  if (a.op === "=") return v === x;
  if (a.op === "~=") return v.split(/\s+/).includes(x);
  if (a.op === "|=") return v === x || v.startsWith(`${x}-`);
  if (a.op === "^=") return x !== "" && v.startsWith(x);
  if (a.op === "$=") return x !== "" && v.endsWith(x);
  return x !== "" && v.includes(x);
}

function pseudoMatches(p, el, state) {
  const siblings = () => elementSiblings(el);
  switch (p.name) {
    case "is":
    case "where":
    case "matches":
    case "-webkit-any":
      return p.list.some((s) => matches(s, el, state));
    case "not":
      return !p.list.some((s) => matches(s, el, state));
    case "has":
      return true;
    case "root":
      return el.tag === "html";
    case "first-child":
      return siblings()[0] === el;
    case "last-child":
      return siblings().at(-1) === el;
    case "only-child":
      return siblings().length === 1;
    case "link":
    case "any-link":
      return el.tag === "a" && "href" in el.attrs;
    case "empty":
      return el.children.length === 0;
    default:
      if (STATE.has(p.name)) return state;
      return /^(nth-|first-of-type|last-of-type|only-of-type|lang|dir|defined)/.test(p.name);
  }
}

function compoundMatches(c, el, state) {
  if (c.tag && c.tag !== el.tag) return false;
  if (!c.ids.every((id) => el.attrs.id === id)) return false;
  if (!c.classes.every((name) => el.classes.includes(name))) return false;
  if (!c.attrs.every((a) => attrMatches(a, el))) return false;
  return c.pseudos.every((p) => pseudoMatches(p, el, state));
}

function matchFrom(selector, k, el, state) {
  const part = selector.parts[k];
  if (!compoundMatches(part.compound, el, state)) return false;
  if (k === 0) return true;
  if (part.combinator === ">")
    return isEl(el.parent) && matchFrom(selector, k - 1, el.parent, state);
  if (part.combinator === " ") {
    for (let a = el.parent; isEl(a); a = a.parent)
      if (matchFrom(selector, k - 1, a, state)) return true;
    return false;
  }
  const siblings = elementSiblings(el);
  const before = siblings.slice(0, siblings.indexOf(el));
  if (part.combinator === "+")
    return before.length > 0 && matchFrom(selector, k - 1, before.at(-1), state);
  return before.some((s) => matchFrom(selector, k - 1, s, state));
}

/** Whether a parsed selector matches an element. `state` treats :hover and :focus as on. */
export function matches(selector, el, state = false) {
  return selector.parts.length > 0 && matchFrom(selector, selector.parts.length - 1, el, state);
}
