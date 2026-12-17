// Load a built page for the landing checks: its HTML tree and the inline and local
// linked stylesheets, in document order.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { newSheet, parseCss } from "./css.mjs";
import { parseHtml, textOf, walk } from "./html.mjs";

export async function loadPage(file, { root } = {}) {
  const tree = parseHtml(await readFile(file, "utf8"));
  const base = path.dirname(file);
  const siteRoot = root ?? base;
  const sheet = newSheet();
  const skipped = [];
  for (const node of walk(tree)) {
    if (node.type !== "el") continue;
    if (node.tag === "style" && (!node.attrs.media || node.attrs.media === "all"))
      parseCss(textOf(node), sheet);
    const rel = (node.attrs.rel ?? "").toLowerCase().split(/\s+/);
    if (node.tag !== "link" || !rel.includes("stylesheet") || !node.attrs.href) continue;
    if (node.attrs.media && !/^(all|screen)$/.test(node.attrs.media)) continue;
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
  return { tree, sheet, skipped };
}
