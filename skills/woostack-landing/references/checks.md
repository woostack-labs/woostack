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

## Adopt

1. Copy `scripts/page.mjs`, `scripts/tells-check.mjs`, and `scripts/copy-check.mjs` into the project,
   for example `scripts/landing/`. They need only Node.
2. Copy `templates/lighthouserc.json.template` to `lighthouserc.json` and
   `templates/landing-checks.yml.template` to the CI workflow folder without the `.template`
   suffix. Replace each `{{TOKEN}}`; `${{ ... }}` are CI expressions and stay.
3. Add the accessibility scan and screenshots below with the project's existing browser tooling.
4. Open a PR, confirm the checks run, and fix or record any failures.

| Token | Value |
| --- | --- |
| `{{RUNNER}}` | The runner label the repository's other workflows use. |
| `{{SETUP_STEPS}}` | Checkout, toolchain, and install steps copied from the existing CI workflow, with its pinned action versions. |
| `{{BUILD_COMMAND}}` | The command that builds the static page. |
| `{{BUILD_DIR}}`, `{{PAGE_FILE}}`, `{{PAGE_PATH}}` | The build output folder, the page's HTML file inside it, and its URL path. |
| `{{CHECKS_DIR}}` | Where the scripts were copied. |
| `{{PACKAGE_EXEC}}`, `{{LHCI_VERSION}}` | The package runner the repository uses and a pinned current `@lhci/cli` version. |
| `{{A11Y_COMMAND}}` | The accessibility scan command. |
| `{{UPLOAD_ARTIFACT_ACTION}}` | The artifact upload action, pinned like the repository's others. |
| `{{LANDING_SOURCE_GLOB}}` | Paths that change the page. |

For a server-rendered page, replace `staticDistDir` with `startServerCommand` and full `url`
values in `lighthouserc.json`. Reports stay in the job's files; don't upload them to public storage.

## Tells check on a client-rendered page

The scripts read built HTML and its local stylesheets. If the page renders in the browser,
prerender it, or save the rendered HTML from the browser and run the check on that file. A page with
under 20 words of text fails with a hint to do this.

## Accessibility scan

Run axe or an equivalent against the built page with the project's browser test tool, such as an
axe integration for its end-to-end runner, or a command-line axe runner against a local server.
Fail on serious and critical violations. Lighthouse's accessibility score covers only part of this.

## Screenshots

Capture the first screen and the full page at these sizes and attach them to the PR:

| Width | Height |
| --- | --- |
| 390 | 844 |
| 768 | 1024 |
| 1280 | 800 |
| 1920 | 1080 |

Add dark mode and reduced motion when the page supports them. The 390 and 1280 first screens must
show the headline, the sentence, and the primary action.
