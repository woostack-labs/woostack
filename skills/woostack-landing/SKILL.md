---
name: woostack-landing
description: Use when planning, building, reviewing, or measuring a marketing landing page, from the written brief and design directions through build rules, automated checks for generated-looking design, a five-second test, and post-launch measurement. Not for product UI screens or app flows.
---

# woostack-landing

Take one landing page from brief to measured result. The page should say what the product does,
for whom, and what to do next, in plain words, and look made for its audience rather than
generated. This skill needs no other skill installed. An installed prototyping or design skill
can help with directions; treat it as optional and continue without it.

## Scope

The request sets the scope: a brief, directions, a build, a review, check adoption, or a
measurement plan. Briefs, directions, and reviews are read-only on the project. Building or adopting
checks needs a request to change the project; commits, PRs, and deploys need their own request.
The owner picks the direction and makes the final taste call. If the owner is unavailable, recommend
a direction, record it as unapproved, and continue only if the request allows. Never invent a fact: a missing
number, quote, logo, or screenshot stays absent and is listed as missing.

## Steps

1. **Brief.** Write the brief before any design: the one action, the audience, where they arrive
   from, the real material, what is missing, and the success measure. See [brief](references/brief.md).
2. **Make it memorable.** Build a reference board, draw two or three directions from the audience's
   world with at least one ambitious option, plan one signature moment, and run the desirability
   test on the directions. Stop for the owner's pick. See [make it memorable](references/memorable.md).
3. **Build.** Follow the [build rules](references/build-rules.md) and avoid the
   [AI tells](references/ai-tells.md). Use the project's tokens and components.
4. **Check.** Run the tells and copy checks, Lighthouse budgets, an accessibility scan, and
   screenshots at 390, 768, 1280, and 1920 px. Adopt them once per project from
   [checks](references/checks.md) and the `templates/` assets.
5. **Review.** Review the page against the brief and checklist, then have the owner run the
   people tests. See [review](references/review.md) and the
   [five-second test](references/five-second-test.md).
6. **Measure.** Track the funnel with privacy-first defaults and choose a test method that fits the
   traffic. See [measurement](references/measurement.md) and [low traffic](references/low-traffic.md).

The [research notes](references/research.md) give the sources behind these defaults. Most are
correlational: treat them as defaults, not guarantees.

## Scripts

`scripts/` holds dependency-free Node scripts. Run them against the built HTML page, not the
source:

```sh
node scripts/tells-check.mjs dist/index.html   # tells, banned words, reading grade
node scripts/copy-check.mjs copy.md            # copy only, before or after the build
node --test scripts/*.test.mjs                 # self-test on the fixtures
```

Exit code 0 passes, 1 fails, and 2 is a usage error. [Checks](references/checks.md) explains how
a project copies them to run on every PR.

## Result

Report what was produced: the brief, the chosen direction, changed files, check results with
their counts, review findings, and the measurement plan. Report checks not run and unmet build
rules separately from those that passed.
