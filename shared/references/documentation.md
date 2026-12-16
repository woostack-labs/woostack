# Technical documentation

Read this before planning authorized documentation work, alone or alongside code. It works inside
the active workflow's rules and creates no separate workflow, approval, or publication authority.
For reader types and writing rules, read [writing documentation](documentation-writing.md).

## One-page standard

1. **One page per document.** Aim for about 500 words per Markdown document, with a hard limit of
   4 KB (4096 bytes). This covers `AGENTS.md`, `README.md`, `DESIGN.md`, `docs/*.md`, and repo skills.
2. **Keep only what can't be looked up elsewhere:** verify commands, steps only the owner can do,
   decisions with a one-line reason, and gotchas. If code, a workflow, a script or config, the
   design catalog, vendor docs, Git history, or an issue or PR already says it, link to it or drop
   it. Never restate it.
3. **Layout:**
   - `AGENTS.md`: verify commands, hard rules, and a "where to look" list of links.
   - `README.md`: what the project is, a quick start, and links out.
   - `DESIGN.md`: design principles plus links to the tokens and component catalog, not a
     component-by-component copy.
   - `docs/<topic>.md`: only when a topic has essential facts that fit nowhere else; one page each.
   - Procedures agents run, such as releases and operator runbooks: a one-page repo skill that
     loads only when used.
   - Decisions: `docs/decisions/NNN-title.md`, a few lines each, never required reading.
   - Plans and one-time operator steps: the issue or PR, not the repository. Delete finished plans.
   - Generated data, such as symbol lists: `.json` or `.csv`, not `.md`.
4. **One fact, one place.** Link instead of copying. A change that adds doc text removes whatever
   it makes stale.
5. **Enforce it in CI.** A docs-size check fails a PR when any tracked `.md` file is over 4 KB.
   Allow-list only generated or vendored files, such as tool-written changelogs and third-party
   notices. Where a project lacks the check, recommend it; adding it is separately authorized
   tooling work.

## Editing existing documents

Replace or delete; don't append. Every edit that adds text removes the text it makes stale,
duplicated, or restated. A document at or over the limit gets split by topic or cut, never
extended. Move an agent procedure to a repo skill, a decision to `docs/decisions/`, and a plan to
its issue. Edit authoritative content, not generated output.

## Plan

1. Name the reader, what they already know, and what they should be able to do, find, or
   understand. Pick one purpose per page.
2. Read the source of each claim: implementation, configuration, commands, existing docs, and
   confirmed decisions. Keep implemented behavior, agreed direction, and open questions apart.
   Code shows behavior, not historical rationale.
3. Choose the smallest change: which page or section to replace, what to cut, and what to link.
4. Decide which claims need source checks, which paths need a safe walkthrough, and which link,
   format, or rendering checks apply. Resolve material gaps before writing claims that need them.

## Verify

- Read as the intended reader from the stated starting point: can they find what they need,
  see important conditions, recognize success, and recover from the common failure?
- Check claims, names, defaults, options, and example results against current source. Separate
  observed results from illustrative examples and commands only inspected.
- Run changed examples only where safe and authorized. Documentation work grants no permission for
  destructive actions, external writes, credentials, deployment, or unrelated setup.
- Check changed paths, links, anchors, schemas, and each changed file's size against the limit.
  Prose edits need no new test harness; use a rendering or build check when the change can affect it.
- Reread the changed prose for clarity, consistent terms, and unnecessary repetition.
- Report the checks actually run and any unmet criteria through the active workflow.
