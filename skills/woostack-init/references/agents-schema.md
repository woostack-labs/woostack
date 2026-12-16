# AGENTS.md schema

Format: the [AGENTS.md convention](https://agents.md/), unversioned Markdown with no required
fields. Follow the [rules for every schema](document-schemas.md#rules-for-every-schema).

## Layout

`AGENTS.md` holds three things, in a handful of short lines each:

- **Verify commands:** the checks to run before handing work back, with working directories when
  they matter.
- **Hard rules:** non-obvious constraints and recurring pitfalls that change how an agent works
  here.
- **Where to look:** a short list of links to the documents, skills, and decision records an
  agent may need for a specific task. It is a map, not required reading.

Keep an instruction only if it changes an agent's work and is not cheaply discoverable from code,
configuration, or existing docs. Delete generic coding, testing, and tool advice; directory or
script inventories; duplicated workflows; and stale rules.

Procedures agents run, such as releases and operator runbooks, become a one-page repo skill that
loads only when used; `AGENTS.md` links it. Don't turn deleted boilerplate into new reference
files. Add nested `AGENTS.md` files only for a real local exception, and respect host precedence
and existing scoped requirements.

## Compatibility and data

Record confirmed compatibility and data commitments when they affect implementation. Neither
"unreleased" nor `0.x` proves there are no consumers or that data is disposable. When no backwards
compatibility is required, say so briefly: update affected callers and remove superseded paths
instead of adding speculative shims. This does not authorize unrelated rewrites or data resets;
retained data and existing commitments stand unless explicitly changed. Resolve material unknowns
with the user instead of inventing policy.
