// CSS value helpers for the landing checks: colours, lengths and font weights.
const NAMED = {
  white: "#fff",
  black: "#000",
  purple: "#800080",
  violet: "#ee82ee",
  indigo: "#4b0082",
  blue: "#00f",
  beige: "#f5f5dc",
  ivory: "#fffff0",
  linen: "#faf0e6",
  cornsilk: "#fff8dc",
  oldlace: "#fdf5e6",
  wheat: "#f5deb3",
  antiquewhite: "#faebd7",
  floralwhite: "#fffaf0",
  navajowhite: "#ffdead",
  blanchedalmond: "#ffebcd",
  bisque: "#ffe4c4",
  papayawhip: "#ffefd5",
};

function hsl(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  return { h: (h * 60 + 360) % 360, s: d ? (d / (1 - Math.abs(2 * l - 1))) * 100 : 0, l: l * 100 };
}

// OKLCH to gamma-encoded sRGB (0-1), clamped.
function oklchToRgb(L, C, H) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return linear.map((x) => {
    const v = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
    return Math.min(1, Math.max(0, v));
  });
}

const num = (v, scale = 1) =>
  String(v).endsWith("%") ? (parseFloat(v) / 100) * scale : parseFloat(v);

/** Every colour in a CSS value as { h, s, l } (hex, rgb(), hsl(), oklch() and a few names). */
export function colorsIn(value) {
  const out = [];
  const text = String(value)
    .toLowerCase()
    .replace(/\b[a-z]+\b/g, (w) => NAMED[w] ?? w);
  const pattern = /#([\da-f]{3,8})\b|rgba?\(([^)]*)\)|hsla?\(([^)]*)\)|oklch\(([^)]*)\)/g;
  for (const m of text.matchAll(pattern)) {
    let rgb;
    if (m[1]) {
      const hex = m[1].length <= 4 ? m[1].slice(0, 3).replace(/./g, "$&$&") : m[1].slice(0, 6);
      rgb = [0, 2, 4].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);
    } else if (m[2]) {
      rgb = m[2]
        .split(/[\s,/]+/)
        .slice(0, 3)
        .map((v) => num(v, 255) / 255);
    } else if (m[3]) {
      const [h, s, l] = m[3].split(/[\s,/]+/).map((v) => parseFloat(v));
      if ([h, s, l].every(Number.isFinite)) out.push({ h: ((h % 360) + 360) % 360, s, l });
      continue;
    } else {
      const [L, C, H] = m[4].split(/[\s/]+/);
      rgb = oklchToRgb(num(L), num(C, 0.4), parseFloat(H) || 0);
    }
    if (rgb.every(Number.isFinite)) out.push(hsl(...rgb));
  }
  return out;
}

/** Length in em (px assumes a 16px font); null when unknown. */
export function lengthEm(value) {
  const m = /^\s*(-?[\d.]+)(em|rem|px|ch)?\s*$/.exec(String(value));
  if (!m) return String(value).trim() === "normal" ? 0 : null;
  const n = parseFloat(m[1]);
  return m[2] === "px" ? n / 16 : n;
}

export function fontWeight(value, inherited = 400) {
  const v = String(value ?? "").trim();
  if (!v || v === "inherit" || v === "unset") return inherited;
  if (v === "normal" || v === "initial") return 400;
  if (v === "bold") return 700;
  if (v === "bolder") return inherited < 400 ? 400 : inherited < 600 ? 700 : 900;
  if (v === "lighter") return inherited > 700 ? 700 : inherited > 500 ? 400 : 100;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : inherited;
}
