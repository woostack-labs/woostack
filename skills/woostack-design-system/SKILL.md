---
name: woostack-design-system
description: Use to create a project's component catalog from its own components and tokens, check an existing catalog for gaps and drift, or make a named addition or repair.
---

# woostack-design-system

Give a project a catalog where people can see and use its real components in their variants, states
and themes. The project owns the result and can run it without this skill.

## What to do

- **No catalog yet:** create one locally.
- **A catalog exists:** report gaps and drift, and change nothing. Look for one under another name or
  in another package first.
- **A named addition, repair or migration:** do that and leave the rest alone.

Finish with local changes unless the user also asked for a commit or pull request.

## What good looks like

- Specimens import the project's real public components, tokens, styles and providers. Never a copy or
  a lookalike. Adapt the specimen to the component, not the component to the catalog.
- Existing choices stay. A project on shadcn/ui, Tailwind or anything else keeps it.
- Prefer Storybook when it supports the project's framework, and use its own navigation and search.
  Otherwise use the smallest thing that fits the repository. Skip usage manuals and copy-code panels.
- If the project's framework can't render a control the user wants, put a separate React catalog in
  its own package and label it as catalog-only. The product's framework and dependencies don't change.
- Create a component only when one is truly missing. Take it from the current
  [Base UI documentation](https://base-ui.com/react/overview/quick-start), not from memory, style it
  with plain CSS and the project's tokens, and keep the upstream license notice.
- Styles use tokens, never raw values. When tokens are generated from a source such as JSON, use the
  generated output and edit neither. A missing token is a gap to report, not a value to invent.
- Without design rules, stay neutral rather than inventing a brand.

Say what the catalog will cover and leave out before you build it, and don't quietly shrink that
later. Keep the list in the catalog's README: each component, where it comes from, and gaps.

## Check it

Run the project's checks and the catalog's build, then open it in a browser. Every listed specimen
renders. Search, direct links, keyboard use and a narrow screen work. Themes also reach overlays.
Dialogs, menus and selects open, close and return focus. A successful build proves none of this.

Report where the catalog is, how to run it, what it covers, the gaps and what you couldn't check.
