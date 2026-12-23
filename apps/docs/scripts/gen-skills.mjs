// Writes a docs page for every skill in ../../skills. The pages are gitignored: edit the skills.
import { access, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKILLS_DIR = fileURLToPath(new URL("../../../skills/", import.meta.url));
const OUT_DIR = fileURLToPath(new URL("../content/docs/skills/", import.meta.url));
const SOURCE = "https://github.com/woostack-labs/woostack/blob/main/skills";
const ORDER = [
  "woostack-execute",
  "woostack-orchestrate",
  "woostack-whiteboard",
  "woostack-prototype",
  "woostack-debug",
  "woostack-qa",
  "woostack-design-system",
  "woostack-init",
];

export function parseSkill(name, raw) {
  const match = /^---\nname: (.+)\ndescription: (.+)\n---\n+# .+\n([\s\S]*)$/.exec(raw);
  if (!match) throw new Error(`${name}: SKILL.md needs a name, a one-line description and a title`);
  const [, declared, description, body] = match;
  if (declared !== name) throw new Error(`${name}: SKILL.md is named ${declared}`);
  // Assistants read this as YAML, where an unquoted ": " or a leading quote changes the value.
  if (/: |^["']/.test(description)) throw new Error(`${name}: reword the description without ": "`);
  return { description, body: body.trim() };
}

export const localLinks = (body) =>
  [...body.matchAll(/\]\((?!https?:|#)([^)#]+)/g)].map((match) => match[1]);

export function renderPage(name, { description, body }) {
  const linked = body.replace(/\]\((?!https?:|#)/g, `](${SOURCE}/${name}/`);
  return `---
title: ${name}
description: ${JSON.stringify(description)}
---

[View source on GitHub](${SOURCE}/${name}/SKILL.md)

${linked}
`;
}

async function main() {
  const names = (await readdir(SKILLS_DIR)).filter((name) => !name.startsWith(".")).sort();
  if (names.join() !== [...ORDER].sort().join()) {
    throw new Error(`skills/ has ${names.join(", ")}; update ORDER in gen-skills.mjs to match`);
  }
  await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(OUT_DIR, { recursive: true });
  for (const name of ORDER) {
    const skill = parseSkill(name, await readFile(path.join(SKILLS_DIR, name, "SKILL.md"), "utf8"));
    for (const link of localLinks(skill.body)) await access(path.join(SKILLS_DIR, name, link));
    await writeFile(path.join(OUT_DIR, `${name}.mdx`), renderPage(name, skill));
  }
  await writeFile(
    path.join(OUT_DIR, "meta.json"),
    `${JSON.stringify({ title: "Skill reference", pages: ORDER }, null, 2)}\n`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
