// Dependency-free HTML reading for the landing checks: a small tree, no layout.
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

/** A code point as text, with zero, surrogates and anything above U+10FFFF as U+FFFD. */
export function codePoint(code) {
  const valid =
    Number.isInteger(code) && code > 0 && code <= 0x10ffff && (code < 0xd800 || code > 0xdfff);
  return String.fromCodePoint(valid ? code : 0xfffd);
}

export function decodeEntities(text) {
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, name) => {
    if (name[0] === "#") {
      const code =
        name[1] === "x" || name[1] === "X" ? parseInt(name.slice(2), 16) : +name.slice(1);
      return codePoint(code);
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
  const lower = html.toLowerCase();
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
      const end = lower.indexOf(`</${tag}`, i);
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
  return node.children.map((c) => (c.type === "el" && c.tag === "br" ? " " : textOf(c))).join("");
}

export const isEl = (node) => node?.type === "el" && node.tag !== "#root";

export function closest(node, test) {
  for (let n = node; n; n = n.parent) if (isEl(n) && test(n)) return n;
  return null;
}

export const descendants = (el) => [...walk(el)].filter((n) => n.type === "el");

export function previousElement(el) {
  const siblings = el.parent?.children.filter((c) => c.type === "el") ?? [];
  return siblings[siblings.indexOf(el) - 1] ?? null;
}

export const directText = (el) =>
  el.children
    .filter((c) => c.type === "text")
    .map((c) => c.text)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
