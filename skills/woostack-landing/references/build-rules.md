# Build rules

Read before building or changing the page. Each rule says how to check it. The
[research notes](research.md) give the sources; most are correlational, so treat the rules as
defaults, not guarantees.

| Rule | Check |
| --- | --- |
| The headline, one sentence, and the primary action are visible without scrolling at 1280 × 800 and 390 × 844. | Screenshots at both sizes; nothing important below the fold line. |
| The page has one primary action. Secondary links are few and quieter. | The tells check reports `actions` and `actionTargets`; review that one target dominates. |
| Copy reads at grade 7 or below. | `copy-check.mjs` fails above grade 7 by default. |
| Every number has a source on the page. | The tells check fails on unsourced stats. |
| Colours, type, spacing, and radii come from the project's tokens. | Review the diff for raw values; reuse existing components. |
| Every animation has a `prefers-reduced-motion` fallback. | Emulate reduced motion and look at the page; search the CSS for animations outside a motion query. |
| There is one strong idea of the page's own, such as the product working in the hero. | Review against the signature moment in [make it memorable](memorable.md). |
| The page avoids the [AI tells](ai-tells.md). | The tells check plus the manual items in that checklist. |
| The page works without scripting. | Load the built HTML with scripts disabled: headline, promise, and action still work. |

## Copy

- Lead with what the visitor gets, in their words from the brief.
- Short sentences and common words. Name the product's real nouns.
- No jargon the audience wouldn't use. Explain or cut it.
- Action labels say what happens next: "Start a free plan", not "Get started".

## Sources on the page

Mark a sourced number so the check and the reader can both see it:

- Put the source in the same container (`figure`, `li`, `article`, `blockquote`, `section`, `div`) as a
  `<cite>` or a footnote link (`<sup><a href="#note-1">1</a></sup>`), or
- add `data-source="<where it came from>"` to the number's element and show that source nearby.

Prices, dates, and plain counts such as "12 seats" are not flagged. Percentages, multipliers
(`3x`), `+` counts, `K`/`M`/`B` suffixes, and grouped thousands are. Sample figures in a drawn
product demo aren't claims: mark the demo `data-tells-sample` (see [AI tells](ai-tells.md)).

## Performance

Keep the hero light: size and compress the hero image, preload it when it is the largest element,
load non-critical scripts after the page is interactive, and avoid layout shift from late fonts,
images without dimensions, or banners. The budgets live in [checks](checks.md).
