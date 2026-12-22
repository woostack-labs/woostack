# AGENTS.md

WooStack publishes eight skills for coding assistants and a documentation site. Most work here is
writing.

## Check your work

From the root, after `pnpm install --frozen-lockfile`:

- `pnpm verify` runs the tests, type check, lint and format check.
- `pnpm build` builds the site. Run it when you change a skill, a page or the site itself.
- After changing how a skill works, give it to a fresh assistant with a small real task. The checks
  only show that the files are well formed.

## Rules

- A skill trusts a strong model. It says what the skill is for, what a good result is, and the facts
  and limits a model wouldn't know. Leave out steps, repeated warnings and general advice. Prefer
  removing a sentence to adding one.
- Each skill works alone: it needs no other skill and links to nothing outside its folder. Skills must
  not contradict each other or this file.
- Skills and pages work with any assistant, so describe what is needed rather than one product's tools.
- People have these skills installed. Get the owner's approval before renaming or removing one, or
  changing the options or output of the prototype scripts. A removed skill leaves no alias.
- A small, clear change goes straight to a pull request. Decide technical questions yourself.
- New visible UI needs a prototype the owner has approved.
- Merging to `main` publishes the site. Keep every pull request deployable, open it ready for review
  with checks passing, and use a Conventional Commit title.
- Don't commit secrets, screenshots, personal names or private hostnames.
- `.claude/CLAUDE.md` is a symlink to this file.

## Where to look

- [ARCHITECTURE.md](ARCHITECTURE.md): how skills become pages and how the site is published.
- [PRODUCT.md](PRODUCT.md): who this is for and what it leaves out.
- [apps/docs/AGENTS.md](apps/docs/AGENTS.md): writing and changing the site.
