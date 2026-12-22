# Contributing

Corrections, simpler wording and removals are all welcome. For a new skill, open a
[proposal](.github/ISSUE_TEMPLATE/feature_request.yml) first. For something that doesn't work, open a
[report](.github/ISSUE_TEMPLATE/bug_report.yml).

You need the Node.js and pnpm versions in [package.json](package.json).

```bash
pnpm install --frozen-lockfile
pnpm dev      # the site, at http://localhost:3000
pnpm verify   # tests, types, lint and format
pnpm build
```

- **Change a skill:** edit its folder in `skills/`, and the guide in `apps/docs/content/docs/guides/` if
  people will notice. Then try the skill on a small real task, and say in the pull request what happened.
- **Change a page:** edit `apps/docs/content/docs/`. The pages under `skills/` there are generated.

[AGENTS.md](AGENTS.md) has the rules that apply to every change. Pull requests run the lint check and a
build of the site.
