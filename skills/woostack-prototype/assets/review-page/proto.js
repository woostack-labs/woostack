// Shared by index.html and app.html. Edit the config; keep the order fixed so URLs and keys keep their meaning.
window.PROTO = {
  title: "Order status notice",
  // motion: true marks a variant with entrance or state motion worth replaying.
  variants: [
    { id: "quiet", name: "Quiet", note: "Inline line under the header" },
    { id: "card", name: "Card", note: "Floating card, bottom left", motion: true },
    { id: "chip", name: "Chip", note: "Compact chip, top right", motion: true },
  ],
  // States worth firing for this surface. Omit the list to drop the Fire section.
  fires: [
    { id: "success", label: "Success", key: "s" },
    { id: "error", label: "Error with Retry", key: "e" },
    { id: "loading", label: "Loading, then saved", key: "l" },
    { id: "long", label: "Long copy", key: "w" },
    { id: "clear", label: "Clear all", key: "c" },
  ],
  pages: [
    { id: "list", label: "Orders" },
    { id: "detail", label: "Order detail" },
  ], // One page or none drops the Page section.
  themes: ["light", "dark"], // One theme drops the Theme section.
  viewports: [
    { id: "phone", label: "Phone", width: 390, height: 844 },
    { id: "desktop", label: "Desktop", width: 1280, height: 800, fit: true },
  ],
};

// Harness helpers below: state, URL parameters and shortcuts shared by both pages.
(() => {
  const P = window.PROTO;
  const ids = (list) => (list ?? []).map((item) => item.id ?? item);
  const pick = (value, list, fallback) => (list.includes(value) ? value : fallback);
  // Motion and Replay follow the variants marked motion: true.
  P.hasMotion = (id) => Boolean(P.variants.find((variant) => variant.id === id)?.motion);
  P.anyMotion = P.variants.some((variant) => variant.motion);

  P.readState = (search) => {
    const params = new URLSearchParams(search);
    const prefersDark = matchMedia("(prefers-color-scheme: dark)").matches;
    const prefersReduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const themes = P.themes ?? [];
    return {
      v: pick(params.get("v"), ids(P.variants), ids(P.variants)[0]),
      theme: pick(params.get("theme"), themes, prefersDark && themes.includes("dark") ? "dark" : themes[0]),
      page: pick(params.get("page"), ids(P.pages), ids(P.pages)[0]),
      motion: pick(params.get("motion"), ["full", "reduce"], prefersReduce ? "reduce" : "full"),
    };
  };

  P.query = (state) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(state)) if (value) params.set(key, value);
    return `?${params}`;
  };

  const cycle = (list, current, step) => list[(list.indexOf(current) + step + list.length) % list.length];
  const editable = "input, textarea, select, [contenteditable]:not([contenteditable='false'])";

  // Map a keydown to a command ({ set }, { fire } or { replay }), or null to leave the key alone.
  P.command = (event, state) => {
    if (event.defaultPrevented || event.isComposing) return null;
    if (event.altKey || event.ctrlKey || event.metaKey) return null;
    if (event.target instanceof Element && event.target.closest(editable)) return null;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const variants = ids(P.variants);
    if (/^[1-9]$/.test(key) && Number(key) <= variants.length) return { set: { v: variants[Number(key) - 1] } };
    if (key === "ArrowRight" && variants.length > 1) return { set: { v: cycle(variants, state.v, 1) } };
    if (key === "ArrowLeft" && variants.length > 1) return { set: { v: cycle(variants, state.v, -1) } };
    const fire = (P.fires ?? []).find((item) => item.key === key);
    if (fire) return { fire: fire.id };
    if (key === "p" && ids(P.pages).length > 1) return { set: { page: cycle(ids(P.pages), state.page, 1) } };
    if (key === "d" && (P.themes ?? []).length > 1) return { set: { theme: cycle(P.themes, state.theme, 1) } };
    if (key === "m" && P.anyMotion) return { set: { motion: state.motion === "reduce" ? "full" : "reduce" } };
    if (key === "r" && P.hasMotion(state.v)) return { replay: true };
    return null;
  };
})();
