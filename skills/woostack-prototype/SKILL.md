---
name: woostack-prototype
description: Use to explore or refine a UI as a working mockup before it is built, compare design directions, lay out screen flows, or share a prototype as a private link. Never edits the product.
---

# woostack-prototype

Build the smallest realistic mockup that answers a design question, so the user can approve how
something looks and works before it is built.

Work outside the product's repository, in a folder of your own, and only read the product. Use
made-up data and fake saves. HTML, CSS and JavaScript are usually enough. Approval covers the exact
version the user saw, and doesn't start the build.

## What good looks like

- It looks like it belongs: the product's own components, tokens, type and voice. Without a brand to
  follow, choose a clear direction for this audience and content over a generic look.
- It works: the main task from start to finish, plus the states that affect the design, such as
  empty, loading, long text, error with recovery, and cancel.
- It holds up on a phone and a desktop, by keyboard, in each theme and with reduced motion.
- Behavior the product has today is kept, or its change pointed out. Something missing from the mockup
  is not a decision to remove it.

Look at it in a browser and use every control before showing it. Refine the same prototype in place,
and copy it before a risky change or a new direction so an approved version is never lost.

## Compare directions

When the direction is open, or the user asks for options, build about three and never more than five.
Each differs in something that matters, such as layout, hierarchy, density or interaction. A new
accent color is not a direction. Give each a descriptive name, the same content and the same care, and
drop one that turns out like another. Show one at a time in its real surroundings, never as thumbnails.
Close with when each is the right choice and what it costs, without picking a winner unless asked.

## Review page

Use the review page when there are directions, states, themes or sizes to switch between. A sidebar
drives a phone frame and a scaled desktop frame of the same page. Below 638 px the app fills the
screen and the controls move into a Menu button.

Copy [the starter](assets/review-page/) into the prototype folder:

- `index.html` is the review page. Leave it as it is; its look stays neutral so it doesn't compete with
  the design.
- `proto.js` starts with the settings to fill in: directions, states to fire, pages, themes and sizes.
  With a single design, set `variants: []`. Sizes are always required. Leave out anything else that
  doesn't apply and its section disappears. Keep the helpers below it.
- `app.html` is the prototype. Mark each direction with `data-proto-variant="<id>"` and each page with
  `data-proto-page="<id>"`, write a `fire(id)` that shows a state in every direction, and keep the
  receiver script at the end. Put motion under `:root[data-motion="full"]`. Change page from inside
  the app with `window.proto.command({ set: { page: "<id>" } })` so both frames follow.

Keys: `1` to `9` and the arrows change direction, `P` page, `D` theme, `M` motion, `R` replay, and each
state has its own letter. `app.html?v=<id>&theme=dark&page=<id>&motion=reduce&fire=<id>` opens one exact
view. It all works from `file://`.

## Lay out a flow

For screens placed side by side on a canvas:

- One group per flow, title and description on top, screens left to right with even gaps. Stack flows
  vertically.
- Each branch gets its own row below the row it leaves, earlier branches higher, with a short note of
  its trigger to the left of its first screen.
- Screens at the same stage share a column across rows; leave the column empty where a branch skips it.
- No arrows or connecting lines. Don't resize or restyle the screens. Add a background only to a screen
  whose edge can't be seen.

## Share as a link

Only when asked. [publish.mjs](scripts/publish.mjs) packs one version into a single page inside a
Cloudflare Worker folder that serves static files. The user deploys it, and Cloudflare Access lets in
only the people they list. You never deploy or touch their account. Its header lists every option.

1. Once per project, create the folder outside the product and the prototype:
   `node scripts/publish.mjs --worker <folder>`. Give the user the deploy and Access steps it prints,
   and stop.
2. After the user says a private window shows the sign-in page, record it with
   `node scripts/publish.mjs --worker <folder> --confirm-access`. Never do this on your own judgment:
   it is what keeps a prototype from going public.
3. Publish: `node scripts/publish.mjs <prototype> --worker <folder> --prototype <name> --snapshot <label>`.
   A published version never changes; a later edit gets a new label.

- Always reuse the same folder. A deploy replaces everything the Worker serves, so a new folder takes
  the older links down.
- The page may load nothing from the network, and is limited to 25 MiB. Save fonts and images locally.
- Files whose paths are built at run time aren't found automatically. When the report mentions their
  folder, publish under a new label with `--include <folder>/`.
- Mark review-only tools, such as an accessibility checker, with `data-proto-review-only` to leave
  them out.
- Open the result locally on a phone-sized and a desktop screen before handing it over. Don't call the
  link live or private until the user confirms it.

## Hand over

Give the user the files, how to open them, the exact version and whether it is approved. For whoever
builds it, add the decisions behind it, which existing components and tokens it uses, what changes from
today's behavior, what is faked, and what you didn't check.
