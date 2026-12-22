# Design: WooStack website

A geometric W and a heavy headline over a precise, ruled layout. Colors, type and spacing are the
variables in [global.css](src/styles/global.css) and the home page's
[CSS module](components/home/home.module.css); use those, not new values.

- **Color:** cobalt fills actions in both themes. Links and focus use mist on dark and cobalt on light,
  because cobalt text on graphite is too hard to read. Keep the colors of callouts and code.
- **Type:** Archivo Black for the wordmark and the home headline only, DM Sans for reading, IBM Plex Mono
  for code and small labels. The font files in `src/fonts/` hold Latin characters only, ship with their
  license texts, and have no other weights.
- **Shape:** square panels and buttons, thin rules instead of shadows. Use the W from
  [brand.tsx](components/brand.tsx); don't redraw it.
- **Motion:** only the short color change on buttons, and none with reduced motion.
- **Docs pages:** keep Fumadocs' own search, menus, sidebar and breakpoints, and keep the home page's
  styles out of them. Wide code and diagrams scroll inside their own box.
- **Focus and size:** a visible 3px focus ring, and home buttons at least 48px tall.
- **Home page:** it points people to the docs. No made-up activity, numbers or prices. The Execute example
  is labeled as an illustration.
- Avoid neon, glows, gradient text and background grids outside the W panel.
