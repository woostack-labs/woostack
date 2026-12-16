# Architecture schema

Format: ordinary Markdown with no required headings, frontmatter, schema marker, or diagram.
Follow the [rules for every schema](document-schemas.md#rules-for-every-schema).

Root `ARCHITECTURE.md` helps contributors and coding agents find where a change goes, see how the
relevant parts interact, and keep architectural boundaries. It is one page of orientation, not
exhaustive coverage.

## Include

- Major components, their responsibilities and entry points, and a coarse code map with
  repository-relative paths.
- Important dependency relationships and runtime or data flows.
- Non-obvious boundaries, invariants, and cross-cutting concerns.
- Links to decision records in `docs/decisions/` and to canonical architecture documents. Never
  infer historical rationale from code alone.

Leave out what the code and configuration already show, such as full directory listings,
dependency lists, and per-module summaries. When the topic outgrows one page, split a section into
`docs/<topic>.md` and link it, or cut it.

## Evidence

Ground claims in representative source, entry points, manifests, configuration, existing
documents, and confirmed decisions. Keep implemented architecture, agreed direction, and open
decisions apart; in a greenfield repository, label confirmed plans as planned. Never invent
infrastructure, components, constraints, or settled decisions to fill a section.

## Ownership

A root overview links to detailed architecture in `DESIGN.md` or elsewhere. Moving or repurposing
an established document needs the user's agreement. Product scope, visual guidance, first-use
instructions, and agent operations stay with their owners under
[document responsibilities](../SKILL.md#document-responsibilities). Use the
[guided workflow](../SKILL.md#guided-authoring) for creation and targeted updates.
