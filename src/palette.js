/* One palette per page load, for everything except the companies' own colours.
   The first colour leads. */
const PALETTES = [
  ["#a78bfa", "#7dd3fc", "#f0abfc", "#fda4af", "#8b9cfb"], // dusk
  ["#fb923c", "#fbbf24", "#f87171", "#fda4af", "#e7b78a"], // ember
  ["#22d3ee", "#5eead4", "#60a5fa", "#a5b4fc", "#86efac"], // tide
  ["#4ade80", "#bef264", "#2dd4bf", "#fde047", "#94d3a2"], // grove
  ["#f472b6", "#c084fc", "#fb7185", "#fdba74", "#a5b4fc"], // bloom
];

/* Draw from a shuffled bag, so a visitor sees every palette before one repeats */
function pick() {
  try {
    let bag = JSON.parse(localStorage.getItem("palettes") || "[]");
    const last = Number(localStorage.getItem("palette") ?? -1);
    if (!Array.isArray(bag) || !bag.length || bag.some(i => !PALETTES[i])) {
      bag = PALETTES.map((_, i) => [i === last ? 1 : Math.random(), i]).sort((a, b) => a[0] - b[0]).map(b => b[1]);
    }
    const next = bag.shift();
    localStorage.setItem("palettes", JSON.stringify(bag));
    localStorage.setItem("palette", next);
    return PALETTES[next];
  } catch {
    return PALETTES[Math.floor(Math.random() * PALETTES.length)];
  }
}

const toRgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const light = rgb => rgb.reduce((sum, v, i) => { const s = v / 255; return sum + [0.2126, 0.7152, 0.0722][i] * (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4); }, 0);

/* The same hue, dark enough to read on the light page */
function deepen(rgb) {
  let k = 1, out = rgb;
  while ((light([240, 240, 240]) + 0.05) / (light(out) + 0.05) < 4.6) { k -= 0.02; out = rgb.map(v => Math.round(v * k)); }
  return out;
}

export const RGB = pick().map(toRgb);
const css = rgb => `rgb(${rgb.join()})`;
export const BRIGHT = RGB.map(css);
export const DEEP = RGB.map(deepen).map(css);
export const tones = dark => (dark ? BRIGHT : DEEP);
