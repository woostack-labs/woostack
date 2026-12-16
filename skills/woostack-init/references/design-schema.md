# Design schema

Format: the [DESIGN.md specification](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md),
verified baseline `alpha`. Follow the
[rules for every schema](document-schemas.md#rules-for-every-schema).

Apply this format to a visual design system, not to an architecture document that happens to be
named `DESIGN.md`. Keep an established system-design meaning and its sources; if a separate visual
record is needed, propose its owner instead of repurposing the root document.

## Layout

`DESIGN.md` holds design principles and links to the tokens and the component catalog. It is one
page and never a component-by-component copy. Use the specification's `##` sections in order,
omitting inapplicable ones: Overview (or Brand & Style), Colors, Typography, Layout (or Layout &
Spacing), Elevation & Depth (or Elevation), Shapes, Components, Do's and Don'ts.

In each section, state the principle and how to apply it, then link the canonical token file or
catalog entry. Record only observed or explicitly agreed tokens, components, and reasons. Avoid
duplicate headings. Cut component inventories, copied token tables, and per-screen notes; the
catalog and token source own them.

## Tokens

Link the project's canonical token source rather than copying values into prose. Frontmatter is
optional; use it only when `DESIGN.md` itself is the token source and the file still fits the
limit. Otherwise keep tokens in their source file, stored as data such as `.json` rather than
Markdown. When frontmatter is used, follow the specification. Its gotchas:

- `version` is `alpha`, never a package version, and `name` is required.
- Keep existing token names, values, and color formats; don't invent a palette or scale.
- A token reference is one `{path.to.token}` value, never concatenated references.
- Keep values the schema can't represent, such as responsive expressions, in their source and
  link them; don't coerce them into false tokens.

Tokens are normative; prose explains how to apply them instead of repeating competing values.
Don't add frontmatter only to claim schema adoption.
