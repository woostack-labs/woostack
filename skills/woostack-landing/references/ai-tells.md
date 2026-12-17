# AI-tell checklist

Read while building and reviewing. Models drift to the most common design choices in their training
data, so generated pages share the same habits. Each tell below has what to do instead and how it
is checked: **fail** means the tells check fails the build, **count** means it reports a count to
review, and **review** means a person checks it.

| Tell | Instead | Check |
| --- | --- | --- |
| An arrow on every button | Let the label say what happens; keep an arrow only where it means "go elsewhere". | count `arrowActions` |
| Eyebrow labels and tracked capitals above headings | Let the heading carry the section; use sentence case. | fail `trackedCapitals`, count `labelsAboveHeadings` |
| A pill above the headline ("Now in beta") | Put news in the sentence under the headline, or leave it out. | count `labelsAboveHeadings`, review |
| `·` separators | Use line breaks, commas, or separate elements. | fail `middotSeparators` |
| Sparkle icons and pulsing status dots | Show the product doing the thing; use status only for real status. | count `sparkles`, `pulsingDots` |
| Bold display type | A display weight of 600 or less with size contrast doing the work. | fail `boldDisplayHeadings` (h1 and h2 at 700 or more, including the browser default) |
| One italic serif word in a heading | Keep the heading in one voice. | count `italicHeadingWords` |
| Cream or beige background by default | Use the project's surface token; pick a tint only from the direction's world. | count `creamBackground` |
| Glow orbs and purple-to-blue gradients | Real material: product screens, photography, illustration. | count `glowEffects`, `purpleBlueGradients` |
| Everything in cards, including three icon cards in a row | Vary the layout: a product shot, a list, a short paragraph. | review |
| 01/02/03 section labels | Headings that say what the section is about. | count `sectionNumberLabels` |
| Quotes with a coloured left border | A named person, their role, and a photo, set as a figure. | count `leftBorderQuotes` |
| Invented round stats | Real numbers with a source on the page, or no number. | fail `unsourcedStats` |
| Scroll reveals on every section, or any on the hero | The hero is there on load. Reveal at most one or two moments that earn it. | fail above 3 `scrollReveals`, count `heroReveals` |
| Tilt on hover | Plain hover and focus states from the project's components. | count `tiltOnHover` |
| The words seamless, quiet, real, truly, and genuinely | Say the specific thing: what it does, how fast, for whom. | fail `bannedWords` |

## Using the counts

Banned words match the standalone word only: hyphenated compounds such as "real-time" or
"quiet-hours" are not flagged.

A counted tell isn't always wrong. One arrow on a link to docs is fine; arrows on all six buttons are
a pattern. Review each non-zero count against the direction and fix it or note why it stays.

To exclude a region that isn't page copy, such as a product demo showing user content, add
`data-tells-ignore` to it. Code in `pre`, `code`, `kbd`, and `samp` is already skipped. Mention every
ignored region in the PR.
