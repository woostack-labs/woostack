# AI-tell checklist

Read while building and reviewing. Models drift to the most common design choices in their training
data, so generated pages share the same habits. Each tell has what to do instead and its check:
**fail** fails the tells check, **count** reports a count to review, **review** is for a person.

| Tell | Instead | Check |
| --- | --- | --- |
| An arrow on every button | Let the label say what happens; keep an arrow only for "go elsewhere". | count `arrowActions` |
| Eyebrow labels and tracked capitals | No tracked capitals; let the heading carry the section. A brand's untracked display capitals are fine. | fail `trackedCapitals`, count `labelsAboveHeadings` |
| A pill above or beside a heading ("Coming soon") | Put news in the sentence under the heading, or leave it out. | count `labelsAboveHeadings`, review |
| `·` separators | Line breaks, commas, or separate elements. | fail `middotSeparators` |
| Sparkle icons and pulsing status dots | Show the product doing the thing; status only for real status. | count `sparkles`, `pulsingDots` |
| Display weight 700 or heavier | Review whether size contrast could do the work; a deliberate brand weight chosen for legibility is fine. | count `boldDisplayHeadings` (h1, h2, browser default included) |
| One italic serif word or accent-coloured phrase in a heading | Keep the heading in one voice and colour. | count `italicHeadingWords`, review |
| Cream or beige background by default | The project's surface token, or a tint from the direction's world. | count `creamBackground` |
| Glow orbs and purple-to-blue gradients | Real material: product screens, photography, illustration. | count `glowEffects`, `purpleBlueGradients` |
| Everything in cards, three icon cards in a row | Vary the layout: a product shot, a list, a paragraph. | review |
| 01/02/03 labels and 1-2-3 step circles | Headings and steps that say what they are; a plain list. | count `sectionNumberLabels`, `stepNumbers` |
| Quotes or callouts with a coloured left border | A named person, role, and photo as a figure; plain text for notes. | count `leftBorderCallouts` |
| Invented round stats | Real numbers with a source on the page, or no number. | fail `unsourcedStats` |
| Scroll reveals on every section, or any on the hero | The hero is there on load; reveal one or two moments at most. | fail above 3 `scrollReveals`, count `heroReveals`, `possibleReveals` |
| Tilt on hover | Plain hover and focus states from the project's components. | count `tiltOnHover` |
| The words seamless, quiet, truly, and genuinely | Say the specific thing: what it does, how fast, for whom. | fail `bannedWords` |
| The word "real" | Keep it only where it is the specific word ("a real conversation" as opposed to typed tiles). | count `watchWords` |

## Using the counts

A counted tell isn't always wrong: one arrow on a docs link is fine, arrows on six buttons are a
pattern. Review each non-zero count against the direction; fix it or note why it stays. Words match
standalone only, so "real-time" isn't flagged. `possibleReveals` counts generic props such as
`data-reveal`, which may be scroll reveals or component props.

## Sample data and exclusions

- Sample figures and labels inside a drawn product demo aren't claims. Mark the demo
  `data-tells-sample`; the stat and `·` checks skip it, everything else still applies. Mock-ups
  marked `aria-hidden="true"` or labelled `aria-label="Sample …"` count as samples too, and runs of
  `···` are skipped.
- `data-tells-ignore` skips every check, for a region that isn't page copy, such as user content in
  a demo. It never covers hero copy or claims. Mention each ignored region in the PR.
- Code in `pre`, `code`, `kbd`, and `samp`, and screen-reader-only text, is already skipped.
