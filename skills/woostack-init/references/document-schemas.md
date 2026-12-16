# Document schemas

These are document contracts, not dependencies on another skill's interview, approval process,
configuration, or sidecars. Apply one after selecting a useful document; no file is required.
Keep short topics in an existing document when that is enough.

| Document | Contract |
| --- | --- |
| `README.md` | [README schema](readme-schema.md) |
| `AGENTS.md` | [AGENTS.md schema](agents-schema.md) |
| `PRODUCT.md` | [Product record](product-schema.md) |
| `ARCHITECTURE.md` | [Architecture schema](architecture-schema.md) |
| Visual `DESIGN.md` | [Design schema](design-schema.md) |
| Anything else | [Other Markdown](#other-markdown) |

## Rules for every schema

- **One page.** Each document follows the [one-page standard](documentation.md#one-page-standard):
  about 500 words, 4 KB hard limit, only facts that can't be looked up elsewhere. Link to code,
  config, workflows, the design catalog, vendor docs, and issues instead of restating them.
- **Replace or delete.** On an existing document, cut stale, duplicated, and restated material
  rather than working around it. An edit that adds text removes what it makes stale. A document
  over the limit is split by topic or cut, never extended. Reconcile old headings with the schema
  instead of appending a second structure.
- **No-op when adequate.** A rerun with unchanged evidence and scope produces no diff.
- **Keep structure safe.** Keep authoritative paths, required frontmatter, scoped instructions,
  and safe symlinks. Moving or repurposing an established document needs the user's agreement.
- **No filler.** Missing facts stay explicit decisions or omissions. Never invent commands,
  claims, or policy to fill a heading. Don't add a schema marker before the content matches it.

## Versions

When asked for the latest format, resolve the current upstream source before changing a schema
marker or structure. If it is unreachable, say latest compatibility is unverified and use the
verified baseline named in the schema. Never derive a schema version from a package version or
downgrade an unfamiliar newer marker; report that conversion as unresolved and continue other work.

## Supporting documents

- `docs/<topic>.md`: only when a topic has essential facts that fit nowhere else; one page each.
- `docs/decisions/NNN-title.md`: one decision per file, a few lines with a one-line reason.
  Link them where relevant; never make them required reading.
- Repo skills: procedures agents run, such as releases and operator runbooks, become a one-page
  skill that loads only when used, instead of text in `AGENTS.md` or `README.md`.
- Plans and one-time operator steps live in the issue or PR, not the repository. Delete finished
  plans rather than archiving them.
- Generated data, such as symbol lists or inventories, is stored as `.json` or `.csv`, not `.md`.

## Other Markdown

Use ordinary Markdown and the [documentation guidance](documentation.md) for contribution,
security, support, community, release, or other selected documents, one page each. Add no schema
markers or mandatory sections. Record only established processes, channels, and commitments; link
canonical policies and release notes instead of copying them. Keep unresolved policy or licensing
choices in the discussion or report until decided.

## Docs-size check

For a new project, recommend a CI check that fails a PR when any tracked `.md` file is over 4 KB,
with an allow-list only for generated or vendored files such as tool-written changelogs and
third-party notices. For an existing project, recommend it once its documents fit. The
recommendation is advisory; adding the check is separate implementation work.
