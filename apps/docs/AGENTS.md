# AGENTS.md (docs site)

The root [AGENTS.md](../../AGENTS.md) applies here too.

- Write for a senior engineer who wants to run a software factory, or use the skills or stack from it. Don't
  explain Git, CI, pull requests or worktrees. Say what to do, why it pays off and what it costs.
- Lead with an example, a table or a diagram. Use short sentences, everyday words and `acme/app` names.
- Verification is the main theme. Explain each fact on one page and link to it from the others.
- On the factory and role pages, explain the practice so that it works with any bot tool. Then put Orca
  commands, settings and feature names in `<Callout title="Orca steps">`. `setup.mdx` is Orca steps throughout.
- Link a source beside each claim that comes from one, and say no more than it does. Name a company's
  numbers as its own, and mark what is only our experience or a suggestion.
- Describe the setup we recommend, not what our own bots and apps do today.
- Check commands and settings against the tool's current help. Put free text in single quotes or a file.
- Use sentence-case headings. Avoid em dashes and en dashes in prose; `—` may mark an empty table cell.
- `setup.mdx` is a tutorial, `factory/` explains how to run it, `roles/` has one page of the same shape for
  each bot, and `skills/` is generated from `../../skills/*/SKILL.md` and gitignored.
- Diagrams use [diagram.tsx](components/diagram.tsx) and need a text description.
- Fumadocs and Astro change between versions. Check the installed packages before changing how they are
  used.
- [DESIGN.md](DESIGN.md) covers how the site looks.
