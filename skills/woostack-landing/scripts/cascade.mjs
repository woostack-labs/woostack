// An approximate cascade for the landing checks: matched rules sorted by layer,
// specificity and order, inline styles, !important, inherited custom properties
// resolved per element, and a few inherited text properties.
import { isEl } from "./html.mjs";
import { matches, parseDeclarations } from "./css.mjs";
import { fontWeight, lengthEm } from "./values.mjs";

const UA_BOLD = new Set(["h1", "h2", "h3", "h4", "h5", "h6", "th"]);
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
const TW_CREAM = {
  "amber-50": "#fffbeb",
  "amber-100": "#fef3c7",
  "orange-50": "#fff7ed",
  "orange-100": "#ffedd5",
  "yellow-50": "#fefce8",
  "yellow-100": "#fef9c3",
};
const ROOT = { own: {}, vars: {}, weight: 400, transform: "none", spacing: 0 };

export function resolveVars(value, vars, depth = 0) {
  if (typeof value !== "string" || depth > 8 || !value.includes("var(")) return value;
  return value.replace(
    /var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\)[^()]*)*))?\)/g,
    (_, name, fallback) => resolveVars(vars[name] ?? fallback ?? "", vars, depth + 1),
  );
}

/** Declarations implied by common utility classes that no loaded stylesheet defines. */
export function utilityDecls(el, defined) {
  const decls = {};
  for (const full of el.classes) {
    if (defined.has(full) || /(^|:)(hover|focus|active|group-hover|peer-hover|dark):/.test(full))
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
    else if ((m = /^bg-\[(#[\da-f]{3,8}|(?:rgb|hsl|oklch)a?\(.+\))\]$/i.exec(c)))
      decls["background-color"] = m[1].replaceAll("_", " ");
    else if ((m = /^bg-(\w+-\d+)$/.exec(c)) && TW_CREAM[m[1]])
      decls["background-color"] = TW_CREAM[m[1]];
  }
  return decls;
}

function indexRules(sheet) {
  const index = new Map();
  const defined = new Set();
  for (const rule of sheet.rules) {
    for (const selector of rule.selectors) {
      if (!index.has(selector.key)) index.set(selector.key, []);
      index.get(selector.key).push({ rule, selector });
      for (const part of selector.parts) part.compound.classes.forEach((c) => defined.add(c));
    }
  }
  return { index, defined };
}

function cascade(entries, inline) {
  const out = {};
  const apply = (decls, important) => {
    for (const [prop, d] of Object.entries(decls))
      if (d.important === important) out[prop] = d.value;
  };
  for (const e of entries) apply(e.rule.decls, false);
  apply(inline, false);
  for (const e of entries) apply(e.rule.decls, true);
  apply(inline, true);
  return out;
}

/** Build per-element style lookups for one parsed page. */
export function makeStyles(sheet) {
  const { index, defined } = indexRules(sheet);
  const memo = new Map();
  const pseudoMemo = new Map();

  function matched(el, { state = false, pseudo = false } = {}) {
    const keys = ["*", el.tag, ...el.classes.map((c) => `.${c}`)];
    if (el.attrs.id) keys.push(`#${el.attrs.id}`);
    const best = new Map();
    for (const key of keys) {
      for (const { rule, selector } of index.get(key) ?? []) {
        if (selector.state !== state || Boolean(selector.pseudoElement) !== pseudo) continue;
        if ((best.get(rule)?.specificity ?? -1) >= selector.specificity) continue;
        if (matches(selector, el, state))
          best.set(rule, { rule, specificity: selector.specificity });
      }
    }
    return [...best.values()].sort(
      (a, b) =>
        a.rule.layer - b.rule.layer || a.specificity - b.specificity || a.rule.order - b.rule.order,
    );
  }

  function style(el) {
    if (!isEl(el)) return ROOT;
    if (memo.has(el)) return memo.get(el);
    const parent = style(el.parent);
    const inline = el.attrs.style ? parseDeclarations(el.attrs.style) : {};
    const declared = { ...utilityDecls(el, defined), ...cascade(matched(el), inline) };
    const vars = { ...parent.vars };
    const custom = Object.keys(declared).filter((k) => k.startsWith("--"));
    for (const k of custom) vars[k] = declared[k];
    for (const k of custom) vars[k] = resolveVars(vars[k], vars);
    const own = {};
    for (const [k, v] of Object.entries(declared))
      if (!k.startsWith("--")) own[k] = resolveVars(v, vars);
    let weight = UA_BOLD.has(el.tag)
      ? 700
      : ["b", "strong"].includes(el.tag)
        ? fontWeight("bolder", parent.weight)
        : parent.weight;
    if (own["font-weight"]) weight = fontWeight(own["font-weight"], parent.weight);
    const letter = own["letter-spacing"];
    const transform = own["text-transform"];
    const result = {
      own,
      vars,
      weight,
      transform: transform && transform !== "inherit" ? transform : parent.transform,
      spacing: letter !== undefined ? (lengthEm(letter) ?? parent.spacing) : parent.spacing,
    };
    memo.set(el, result);
    return result;
  }

  /** Resolved declarations of the element's ::before and ::after boxes. */
  function pseudo(el) {
    if (!pseudoMemo.has(el)) {
      const { vars } = style(el);
      const out = {};
      for (const [k, v] of Object.entries(cascade(matched(el, { pseudo: true }), {})))
        out[k] = resolveVars(v, vars);
      pseudoMemo.set(el, out);
    }
    return pseudoMemo.get(el);
  }

  /** Rules that apply only on hover or focus and match at least one of `els`. */
  function stateRules(els) {
    const found = new Set();
    for (const el of els) for (const { rule } of matched(el, { state: true })) found.add(rule);
    return [...found];
  }

  return { style, own: (el) => style(el).own, pseudo, stateRules };
}
