# Architecture

- `skills/<name>/` is one skill: `SKILL.md` plus any files it uses. The installer copies the folder as it
  is into someone's machine or project, so nothing in it can rely on the rest of this repository.
- `skills/woostack-prototype/assets/review-page/` is the starter people copy to review a prototype.
  `scripts/publish.mjs` packs a prototype into one page, using `bundle.mjs`. They have no dependencies,
  because they run wherever the skill is installed.
- `apps/docs/` is the documentation site: Astro and Fumadocs on a Cloudflare Worker. Guides are written in
  `content/docs/`. `scripts/gen-skills.mjs` makes a page from each `SKILL.md` before every build and stops
  the build when a skill's header or links are broken. After the build, `linkinator` follows every
  internal link and anchor in the finished pages and fails on a dead one.

Every page is a static file. The Worker only answers requests that ask for Markdown.

Cloudflare builds the site for each pull request and publishes it on every merge to `main`, from the
repository root. [apps/docs/README.md](apps/docs/README.md) has the settings. Installed skills don't change
on a merge; people get the new version when they update.

The prototype scripts are tested from `apps/docs/scripts/`, which has the repository's only test runner.
