# Product record

Format: [Impeccable product record](https://github.com/pbakaus/impeccable/blob/main/.agent/skills/impeccable/reference/init.md#step-4-write-productmd),
verified baseline `impeccable:product-schema 1` at Impeccable revision
`6b9d0ffa3a9a884fc95928d2d2d896b0befa5d3e`. Use an installed canonical reference when it is newer.
Follow the [rules for every schema](document-schemas.md#rules-for-every-schema).

Put the marker immediately below the title:

```markdown
# Product

<!-- impeccable:product-schema 1 -->
```

Use these `##` headings where relevant, one page in total:

| Heading | Record |
| --- | --- |
| Platform | Exactly one bare value on its own line: `web`, `ios`, `android`, or `adaptive`. Mobile web is `web`; a wrapper alone is not native UI. Explain in Operating Context. |
| Stack | A confirmed or explicitly delegated greenfield choice and its reason. Omit when the codebase already answers it. |
| Users | Confirmed audiences, their situation, and jobs. |
| Product Purpose | What the product does, why it exists, and agreed success criteria. |
| Positioning | A confirmed differentiator, not a promotional claim. |
| Operating Context | Actual workflows, environments, tools, and materials. |
| Capabilities and Constraints | Scope, non-goals, constraints, terminology, and marked open decisions. |
| Brand Commitments | Binding identity, voice, assets, or references; omit when none. |
| Evidence on Hand | Links to real content, data, demos, or assets; note material absences. |
| Product Principles | Three to five durable principles supported by confirmed facts; never invented to meet a count. |
| Accessibility & Inclusion | Established user needs or required standards; omit when none. |

Omit irrelevant sections. Keep current scope apart from future direction. Visual recipes and
workflow settings belong elsewhere; confirmed brand constraints belong here. Link feature lists,
roadmaps, and research to their issues or documents instead of copying them.

For a CLI, API, or skills library, don't label the whole product `web` because it has a website;
omit an inapplicable Platform section and explain the limit in the report. Don't create a
competing UI product record unless that scoped document was requested.
