# README schema

Format: [GitHub README guidance](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes),
unversioned Markdown with no required headings. Follow the
[rules for every schema](document-schemas.md#rules-for-every-schema).

The root README says what the project is, gives a quick start, and links out. It is one page and
not a copy of the documentation, contributor guide, API reference, or changelog.

## Outcomes

- **Missing:** write the project name, a factual one-line purpose, and the shortest verified
  first-use path. If that path is unknown, report the gap; never fabricate an install or usage
  recipe.
- **Placeholder:** replace unsupported placeholder content with supported facts.
- **Existing:** cut to identity, quick start, and links. Move facts that have another owner there,
  or link the owner, and delete restated material such as copied setup guides, option tables,
  component lists, and release notes. Over the limit means cut, not extend.
- **Adequate:** leave it unchanged.

## Quick start by repository type

| Type | First-use evidence to seek |
| --- | --- |
| Library or SDK | The actual package source and a minimal example using the public API. |
| CLI | Verified installation or local invocation and one useful command. |
| Application | The supported access or local-run path and one representative task. |
| Template | The creation or copy path and required customization before first use. |
| Other or mixed | The primary audience's entry point; link secondary surfaces. |

Include prerequisites and working directories the quick start needs. Use copyable,
language-tagged code fences only for commands and examples verified against scripts, source, or
canonical docs.

## Links, not sections

Link `CONTRIBUTING.md`, `SECURITY.md`, `LICENSE`, canonical docs, and release history when they
exist instead of summarizing them. Prefer repository-relative links. Configuration, development,
testing, and compatibility details belong with their owner; the README links there.

Never invent commands, output, URLs, badges, platforms, license, or project claims. Keep real
screenshots only when they help first use; never invent images. Omit empty headings, marketing
copy, decorative badge collections, and manual tables of contents.

## Verify

Check local files, images, and anchors, and confirm commands against scripts or source. Run
commands only when safe, authorized, and feasible under Init's
[verification step](../SKILL.md#guided-authoring); report which commands were inspected and which
were run. The [guided workflow](../SKILL.md#guided-authoring) keeps write scope, ownership,
dirty-edit, and symlink protections.
