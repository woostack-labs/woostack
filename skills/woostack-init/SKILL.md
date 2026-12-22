---
name: woostack-init
description: Use to set up or tidy a project's root documents, such as AGENTS.md, README.md, PRODUCT.md, ARCHITECTURE.md and DESIGN.md.
---

# woostack-init

Leave a project with the few short documents that help people and coding assistants work in it.
Deleting stale guidance is as useful as writing new guidance, and changing nothing is a valid result.

Read the repository first: existing documents, manifests, scripts, CI and representative code. Then
ask, in one round, only what it can't tell you, such as who the project is for, whether it is or will
be public, what is planned but not built, and which users or data must not break. Skip questions
already answered. If told to go ahead without questions, use what you can support and list the rest
as undecided.

## Which documents

Create a document only when someone needs it now. A small topic belongs in an existing one.

| Document | Holds |
| --- | --- |
| `AGENTS.md` | Check commands, rules the code doesn't show, and links to what an assistant may need. No general coding advice, file listings or repeated documentation. Procedures become a skill. |
| `README.md` | What it is, the shortest tested way to start, and links. |
| `PRODUCT.md` | Who it is for, what it does and doesn't do, and principles that settle arguments. |
| `ARCHITECTURE.md` | Where things live, how the parts connect, and boundaries that must hold. |
| `DESIGN.md` | Visual principles, with links to the tokens and components that hold the values. |
| Others | `CONTRIBUTING.md`, `SECURITY.md` and the like, only for a process that exists. |

## What good looks like

- One page each, 4 KB at most, holding only what can't be looked up in the code, configuration or
  another document. Link instead of copying.
- Every command, path and claim checked against the repository. Planned work is labeled as planned.
- Nothing invented: no license, policy, support promise, metric or reason nobody gave.
- Unreleased or `0.x` doesn't mean nobody depends on it. Write down compatibility and data promises
  only when the user confirms them.
- Existing meaning kept: a `DESIGN.md` about system design stays that, and symlinks and nested
  `AGENTS.md` files keep working.
- Formats, where a tool reads them: `DESIGN.md` can follow the
  [DESIGN.md specification](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md).
  In `PRODUCT.md`, keep an existing `impeccable:product-schema` marker.

Write the files when asked for them; show drafts when asked for drafts. Change only documents, not
code, dependencies or CI. Finish with what you created, cut and left alone, and what is undecided.
