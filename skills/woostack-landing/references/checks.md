# Checks

Read when adopting the automated checks in a project, or when running them. Adopt once, then run
on every PR that touches the landing page. Adoption is a change to the project and needs a request.

## Budgets

| Check | Fails when |
| --- | --- |
| Tells check | Any hard tell in the [checklist](ai-tells.md), or more than 3 scroll reveals |
| Copy check | A banned word, or reading grade above 7 |
| Largest Contentful Paint | Above 2.5 s (median of 3 runs) |
| Cumulative Layout Shift | 0.1 or more (asserted as at most 0.099) |
| Lighthouse performance | Score below 0.9 |
| Lighthouse accessibility | Score below 0.95 |
| Accessibility scan | Any serious or critical violation |

Lighthouse emulates a mid-range phone by default. Keep that default; it is the harder test.

## Motion budget

Checked in review, with reduced motion on and off:

- The headline, sentence, and primary action are there on load, never animated in.
- Animate only `transform` and `opacity`; nothing moves the layout.
- Entrances and state changes take 400 ms or less. The signature moment finishes within about
  3 s, or starts when the visitor acts, and never blocks input.
- Every animation has a `prefers-reduced-motion` version that keeps the point without the movement.

## Adopt

1. Copy the `.mjs` files in `scripts/` (not the tests or fixtures) into the project, for example
   `scripts/landing/`. They need only Node.
2. Copy `templates/lighthouserc.json.template` to `lighthouserc.json` and
   `templates/landing-checks.yml.template` to the CI workflow folder without `.template`.
   Replace each `{{TOKEN}}`; `${{ ... }}` are CI expressions and stay.
3. Add the accessibility scan and screenshots below with the project's browser tooling.
4. Open a PR, confirm the checks run, and fix or record any failures.

| Token | Value |
| --- | --- |
| `{{RUNNER}}` | The runner label the repository's other workflows use. |
| `{{SETUP_STEPS}}` | Checkout, toolchain, and install steps from the existing CI workflow, with its pinned actions. |
| `{{BUILD_COMMAND}}` | The command that builds the static page. |
| `{{BUILD_DIR}}`, `{{PAGE_FILE}}`, `{{PAGE_PATH}}` | The build folder, the page's HTML file in it, and its URL path. |
| `{{CHECKS_DIR}}` | Where the scripts were copied. |
| `{{PACKAGE_EXEC}}`, `{{LHCI_VERSION}}` | The repository's package runner and a pinned current `@lhci/cli` version. |
| `{{A11Y_COMMAND}}` | The accessibility scan command. |
| `{{UPLOAD_ARTIFACT_ACTION}}` | The artifact upload action, pinned like the others. |
| `{{LANDING_SOURCE_GLOB}}` | Paths that change the page. |

Run Lighthouse locally after a build with `npx @lhci/cli@<version> autorun --config=lighthouserc.json`.
For a server-rendered or live page, replace `staticDistDir` with full `url` values (and
`startServerCommand` if needed). Keep reports in the job's files, not public storage.

The scripts read built HTML and its local stylesheets. For a page rendered in the browser,
prerender it or save the rendered HTML and check that file; under 20 words of text fails.

## Accessibility scan

Run axe or an equivalent against the built page with the project's browser test tool or a
command-line axe runner. Fail on serious and critical violations; Lighthouse covers only part.

## Screenshots

Capture the first screen and the full page at 390 × 844, 768 × 1024, 1280 × 800, and
1920 × 1080, and attach them to the PR. Add dark mode and reduced motion when the page supports
them. The 390 and 1280 first screens must show the headline, the sentence, and the primary action.
