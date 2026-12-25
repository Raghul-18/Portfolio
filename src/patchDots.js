/* Patch: a small plug creature, drawn as an ordinary picture, then shown as fine dots */
const LINE = "#17323a", BODY = "#35b3a2", LIGHT = "#6fd8c6", SHADE = "#1f8078", METAL = "#c9d3d8", GLASS = "#0d1f26", CORAL = "#ff8066";
const lerp = (a, b, k) => a + (b - a) * k;

/* Units: feet stand on y = 0, the prongs reach y = -118, x = 0 is the middle.
   tilt: lean. arms: 0 hanging, 1 raised. eyes: open, shut, happy, off or glow.
   look: where the eyes point. step: walking phase. charge: sparks, 0 to 1. wink: -1 or 1 closes that eye.
   wide: eyes this much bigger. wave: hand swing, or null. glitch: how badly the
   screen tears. tangle: how much of the cable is wound around it, 0 to 1. */
function paint(g, { ink = "#e8e8ea", hot = "#7dd3fc", tilt = 0, arms = 0, eyes = "open", look = 0, step = null, charge = 0, wink = 0, wide = 1, wave = null, glitch = 0, tangle = 0 }) {
  const box = (x, y, w, h, r, fill, width = 2.6) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); if (width) { g.strokeStyle = LINE; g.lineWidth = width; g.stroke(); } };
  const cord = (path, color, width) => { g.beginPath(); path(); g.strokeStyle = color; g.lineWidth = width; g.stroke(); };
  g.lineCap = g.lineJoin = "round";

  /* Cable tail, with its own little plug */
  const tail = () => { g.moveTo(24, -20); g.bezierCurveTo(44, -8, 48, -22, 43, -40); };
  cord(tail, LINE, 8); cord(tail, CORAL, 4);
  box(37, -56, 12, 15, 4, CORAL); cord(() => { g.moveTo(40.5, -57); g.lineTo(40.5, -63); g.moveTo(45.5, -57); g.lineTo(45.5, -63); }, ink, 2.6);
  for (const s of [-1, 1]) { const up = step === null ? 0 : Math.max(0, Math.sin(step) * s) * 6; box(s * 14 - 10, -10 - up, 20, 9, 4.5, SHADE); }

  g.save(); g.translate(0, -12); g.rotate(tilt); g.translate(0, 12);
  for (const s of [-1, 1]) box(s * 13 - 5, -117, 10, 32, 3, METAL);
  if (charge > 0) {
    g.globalAlpha = Math.min(1, charge);
    cord(() => { g.moveTo(-13, -119); for (let i = 1; i < 6; i++) g.lineTo(-13 + i * 26 / 6, -114 + (Math.random() - 0.5) * 14 * charge); g.lineTo(13, -119); }, hot, 3);
    g.globalAlpha = 1;
  }
  for (const s of [-1, 1]) {
    const waving = wave !== null && s === -1, up = waving ? 1 : arms, swing = waving ? Math.sin(wave) * 4 : 0;
    const arm = () => { g.moveTo(s * 30, -40); g.quadraticCurveTo(s * 41, lerp(-36, -48, up), s * (lerp(39, waving ? 40 : 44, up)) + swing, lerp(-24, waving ? -72 : -66, up)); };
    cord(arm, LINE, 11); cord(arm, BODY, 6.4);
  }
  box(-33, -94, 66, 84, 20, BODY);
  g.save(); g.beginPath(); g.roundRect(-31.6, -92.6, 63.2, 81.2, 19); g.clip();
  g.fillStyle = LIGHT; g.fillRect(-33, -94, 66, 7); g.fillStyle = SHADE; g.fillRect(-33, -21, 66, 12);
  g.restore();

  /* Its face is a small screen */
  box(-26, -82, 52, 36, 11, GLASS);
  g.save(); g.beginPath(); g.roundRect(-25, -81, 50, 34, 10); g.clip();
  for (const s of [-1, 1]) {
    const x = s * 11.5 + look * 4 + (glitch ? (Math.random() - 0.5) * 7 * glitch : 0), y = -64, closed = eyes === "off" || (eyes === "open" && wink === s);
    if (eyes === "open" && !closed) box(x - 3.6 * wide, y - 7 * wide, 7.2 * wide, 14 * wide, 3.6 * wide, "#eafffa", 0);
    if (eyes === "glow") { g.globalAlpha = 0.4; box(x - 8, y - 11, 16, 22, 8, hot, 0); g.globalAlpha = 1; box(x - 5, y - 8, 10, 16, 5, "#ffffff", 0); }
    if (eyes === "happy") cord(() => g.arc(x, y + 3, 5.5, Math.PI * 1.05, Math.PI * 1.95), "#eafffa", 3.4);
    if (closed) cord(() => { g.moveTo(x - 5, y); g.lineTo(x + 5, y); }, eyes === "off" ? "#5f8a8c" : "#eafffa", 3.2);
    if (eyes === "shut") cord(() => { g.moveTo(x + s * 5, y - 5); g.lineTo(x - s * 4, y); g.lineTo(x + s * 5, y + 5); }, "#eafffa", 3);
  }
  for (let i = 0; i < glitch * 4; i++) { g.fillStyle = [CORAL, hot, GLASS][i % 3]; g.fillRect(-26 + Math.random() * 30, -80 + Math.random() * 30, 12 + Math.random() * 20, 2.5); }
  g.restore();
  box(-5, -36, 10, 10, 5, eyes === "off" ? SHADE : charge > 0 ? hot : CORAL, 2);
  for (let i = 0; i < 2; i++) {
    const far = Math.max(0, Math.min(1, tangle * 2 - i));
    if (!far) continue;
    const loop = () => { g.moveTo(36, -22 - i * 17); g.quadraticCurveTo(36 - 36 * far, -10 - i * 17, 36 - 72 * far, -26 - i * 17); };
    cord(loop, LINE, 8); cord(loop, CORAL, 4);
  }
  g.restore();
}

/* A display of a given height (CSS px) made of dots `pitch` px apart.
   `face` shows only the top half. Returns { w, h, draw(ctx, x, y, pose, scale) }. */
export function patchDisplay(height, pitch, face = false) {
  const dpr = Math.min(2, devicePixelRatio || 1), q = Math.max(2, Math.round(pitch * dpr)), dot = q / dpr;
  const [left, top, wide, tall] = face ? [-46, -122, 92, 82] : [-52, -124, 104, 126];
  const rows = Math.round(height / dot), k = rows / tall, cols = Math.ceil(wide * k);
  const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
  const [small, s] = make(cols, rows), [big, b] = make(cols * q, rows * q), [tile, t] = make(q, q);
  t.globalAlpha = pitch < 2 ? 0.55 : 0.25; t.fillRect(0, 0, q, q); t.globalAlpha = 1; // fills the gaps a little, so fine dots stay bright
  t.beginPath(); t.arc(q / 2, q / 2, q * 0.46, 0, 6.2832); t.fill();
  const dots = b.createPattern(tile, "repeat");
  b.imageSmoothingEnabled = false;
  return {
    w: cols * dot, h: rows * dot,
    draw(ctx, x, y, pose, scale = 1) {
      s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, cols, rows);
      s.setTransform(k, 0, 0, k, -left * k, -top * k); s.save(); paint(s, pose); s.restore();
      b.globalCompositeOperation = "copy"; b.drawImage(small, 0, 0, cols * q, rows * q);
      b.globalCompositeOperation = "destination-in"; b.fillStyle = dots; b.fillRect(0, 0, cols * q, rows * q);
      ctx.drawImage(big, x, y, cols * dot * scale, rows * dot * scale);
    },
  };
}

/* The hero's QR code lends its dots to Patch and takes them back after */
export const field = { take: null, give: null, box: null };
