/* Pictures for the dot matrix, drawn on a canvas one pixel per dot. */
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => { const t = clamp(v); return t * t * (3 - 2 * t); };
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/* 3×5 letters, one digit per row */
const FONT = { A: "25755", B: "65656", C: "34443", D: "65556", E: "74647", F: "74644", G: "34553", H: "55755", I: "72227", K: "55655", L: "44447", M: "57755", N: "65555", O: "25552", P: "65644", Q: "25563", R: "65655", S: "34216", T: "72222", U: "55557", V: "55552", W: "55775", X: "55255", Y: "55222", 0: "75557", 1: "26227", 2: "61247", 3: "61216", 4: "55711", 5: "74616", 6: "34757", 7: "71122", 8: "75757", 9: "75716", "?": "61202", "/": "11244", "<": "12421", ">": "42124", "+": "02720", "%": "51245" };

/* b = brightness, a = accent */
const pen = (g, b, a = 0) => { g.fillStyle = g.strokeStyle = `rgb(${Math.round(b * 255)},${Math.round(b * a * 255)},0)`; };
const box = (g, x, y, w, h) => g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
const text = (g, s, x, y) => [...s].forEach((ch, i) => (FONT[ch] || "").split("").forEach((d, j) => { for (let k = 0; k < 3; k++) if (d & (4 >> k)) box(g, x + i * 4 + k, y + j, 1, 1); }));

const mix = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;

/* ── DRIFT: training waves wipe loose memories; those inside a protected radius survive ── */
const drift = {
  pitch: 11,
  draw() {},
  after(x, y, b, a, t, c, r) {
    const wave = ((t * 0.16) % 1.35) * c, d = x - wave;
    let safe = 0;
    [[0.24, 0.3, 0.17], [0.7, 0.26, 0.14], [0.5, 0.68, 0.2], [0.86, 0.76, 0.12]].forEach(([cx, cy, rad], i) => {
      const near = Math.exp(-(((cx * c - wave) / 5) ** 2));
      const R = rad * Math.min(c, r) * (1 + near * 0.45 + Math.sin(t + i * 2) * 0.05), q = Math.hypot(x - cx * c, y - cy * r);
      safe = Math.max(safe, q < R ? 0.55 + 0.45 * (1 - q / R) : 0, clamp(1 - Math.abs(q - R - 1.6) * 1.6) * 0.5);
    });
    if (safe) return [safe, 1];
    const n = hash(x, y), kept = d > 0 ? 1 : clamp((-d - c * 0.35) / (c * 0.5));
    return [Math.max(n * 0.42 * kept, clamp(1 - Math.abs(d) / 1.6) * 0.7), 0];
  },
};

/* The same dot field for every project, each with the one idea that belongs to it */

/* ── Gostat: noisy traffic goes in, a clear distribution comes out ── */
const gostat = {
  pitch: 11,
  draw() {},
  after(x, y, b, a, t, c, r) {
    const gate = Math.round(c * 0.4), k = x - t * (3 + hash(y, 2) * 6), n = Math.floor(k), f = k - n, on = i => (hash(i, y) < 0.3 ? 0.35 + hash(y, i) * 0.6 : 0);
    const flow = on(n) * f + on(n + 1) * (1 - f);
    if (x < gate) return [Math.max(0.05, flow), 0];
    if (x === gate) return [0.45 + flow * 0.55, 1];
    const v = (x - gate) / (c - gate), hump = (at, w) => Math.exp(-(((v - at) / w) ** 2));
    const top = r * (0.1 + 0.58 * hump(0.42 + 0.1 * Math.sin(t * 0.5), 0.17) + 0.3 * hump(0.8 + 0.05 * Math.sin(t * 0.4 + 2), 0.12) + 0.025 * Math.sin(x * 0.9 + t * 1.7)), up = r - 1 - y;
    if (up > top) return [flow * clamp(1 - v * 3.5) * 0.7, 1];
    return [up > top - 1 ? 1 : 0.22 + 0.5 * (up / top) ** 1.5, 1];
  },
};

/* ── Chat: every room sends its own ripples, and they all cross without colliding ── */
const ROOMS = [[0.2, 0.28], [0.74, 0.2], [0.48, 0.6], [0.14, 0.86], [0.88, 0.76]];
const chat = {
  pitch: 11,
  draw() {},
  after(x, y, b, a, t, c, r) {
    let sum = 0, core = 0;
    ROOMS.forEach(([X, Y], i) => {
      const q = Math.hypot(x - X * c, y - Y * r), beat = 3.4 + i * 0.55;
      for (let k = 0; k < 2; k++) { const age = ((t + i * 1.3) % beat) + k * beat; sum += Math.exp(-(((q - age * 7) / 1.25) ** 2)) * Math.exp(-age * 0.42); }
      const fresh = Math.exp(-((t + i * 1.3) % beat) * 2.2);
      core = Math.max(core, clamp(2.1 + fresh * 0.9 - q));
    });
    return core ? [0.6 + core * 0.4, 0] : [Math.max(0.05, clamp(sum * 1.15)), 1];
  },
};

/* ── AI chatbot: pick a base model and layers close around it: instructions,
   knowledge, tools. The model in the middle never changes, the wrapper does ── */
const BASES = [(x, y) => Math.hypot(x, y), (x, y) => Math.max(Math.abs(x), Math.abs(y)) * 1.12, (x, y) => (Math.abs(x) + Math.abs(y)) * 0.8];
const LAYERS = [
  { at: 0.235, wide: 0.75, spin: 0.22, on: v => (v * 14) % 1 < 0.72 },
  { at: 0.33, wide: 1.5, spin: -0.13, on: v => (v * 9) % 1 < 0.68 },
  { at: 0.43, wide: 1.9, spin: 0.09, on: v => (v * 5) % 1 < 0.3 },
];
const wrap = {
  pitch: 11,
  draw() {},
  after(x, y, b, a, t, c, r) {
    const T = 8, pick = Math.floor(t / T) % 3, f = (t % T) / T, m = Math.min(c * 0.72, r), X = c - m * 0.5 - c * 0.08, Y = r * 0.48;
    const small = Math.max(1.6, m * 0.065), sx = Math.max(small + 0.5, c * 0.1), sy = i => Y + (i - 1) * m * 0.3;
    const go = ease((f - 0.05) / 0.13) * (1 - ease((f - 0.88) / 0.1)), dx = x - X, dy = y - Y, q = Math.hypot(dx, dy);
    let v = 0.05, hue = 0;
    BASES.forEach((far, i) => {
      const u = i === pick ? go : 0, R = mix(small, m * 0.14, u), d = far(x - mix(sx, X, u), y - mix(sy(i), Y, u));
      v = Math.max(v, clamp(R + 0.5 - d) * (i === pick ? mix(0.55, 1, ease(f / 0.05)) : 0.38));
      if (i === pick && u > 0.2) v = Math.max(v, clamp(1 - Math.abs(far(x - sx, y - sy(i)) - small)) * 0.2);
    });
    const angle = Math.atan2(dy, dx) / TAU + 1;
    LAYERS.forEach((l, i) => {
      const shut = ease((f - 0.2 - i * 0.09) / 0.12) * (1 - ease((f - 0.82 - (2 - i) * 0.02) / 0.08)), R = m * (l.at + (1 - shut) * 0.055);
      if (!l.on((angle + t * l.spin * 0.35 + i * 0.13) % 1)) return;
      const lit = clamp(l.wide + 0.4 - Math.abs(q - R)) * mix(0.2, 0.92, shut);
      if (lit > v) { v = lit; hue = shut; }
    });
    /* wrapped: it answers as one model */
    const beat = f > 0.5 && f < 0.86 ? ((f - 0.5) * T) % 1.4 : -1, ring = beat < 0 ? 0 : clamp(1 - Math.abs(q - m * (0.46 + beat * 0.5)) / 1.5) * Math.exp(-beat * 1.7) * 0.7;
    return ring > v ? [ring, 1] : [v, hue];
  },
};

/* ── Lender: a sum goes out in one go and comes back one instalment at a time.
   The gauge in the middle counts the instalments ── */
const lender = {
  pitch: 11,
  draw(g, c, r, t) {
    const w = c > 52 ? 5 : 3, floor = r - (c > 52 ? 7 : 9), rows = Math.max(2, Math.min(5, Math.floor((floor - 3) / 4))), M = w * rows, side = Math.max(2, Math.round(c * 0.09)), right = c - side - w * 4 + 1;
    const out = 0.045, fly = 1.15, month = 1.45, paidFrom = 0.9 + M * out + fly + 0.7, T = paidFrom + rows * month + fly + 1.3, now = t % T;
    const due = n => paidFrom + Math.floor(n / w) * month + (n % w) * 0.07;
    const spot = (k, far) => [(far ? right : side) + (k % w) * 4, floor - 3 - Math.floor(k / w) * 4];
    const coin = (x, y, b, a) => { pen(g, b, a); g.fillRect(x, y, 3, 3); };
    for (let k = 0; k < M; k++) { coin(...spot(k, false), 0.13, 0); coin(...spot(k, true), 0.13, 0); }
    pen(g, 0.3, 0); box(g, side - 1, floor + 1, w * 4 + 1, 1); box(g, right - 1, floor + 1, w * 4 + 1, 1);
    const thick = c > 52 ? 4 : 2, mid = Math.round((side + w * 4 - 1 + right) / 2 - thick / 2);
    for (let n = 0; n < rows; n++) {
      const paid = ease((now - due(n * w + w - 1) - fly) / 0.25) * (1 - ease((now - T + 0.5) / 0.4)), pop = paid * Math.exp(-Math.max(0, now - due(n * w + w - 1) - fly) * 2.5);
      pen(g, mix(0.2, 0.7, paid) + pop * 0.3, paid); box(g, mid, floor - 2 - n * 4, thick, 1);
    }
    for (let i = 0; i < M; i++) {
      /* coin i leaves the top of the lender's stack, and is the last to return */
      const home = spot(M - 1 - i, false), away = spot(i, true), go = (now - 0.9 - i * out) / fly, come = (now - due(M - 1 - i)) / fly;
      if (go <= 0 || come >= 1) { coin(...home, 0.62 + 0.38 * Math.exp(-Math.max(0, come >= 1 ? (come - 1) * 3 : 9)), come >= 1 ? 1 : 0.55); continue; }
      if (go >= 1 && come <= 0) { coin(...away, 0.7 + 0.3 * Math.exp(-(go - 1) * 4), 1); continue; }
      const u = come > 0 ? come : go, [p, q] = come > 0 ? [away, home] : [home, away], peak = Math.min(p[1], q[1]) - 3;
      for (let ghost = 2; ghost >= 0; ghost--) {
        const v = ease(u - ghost * 0.045), lift = Math.sin(v * Math.PI) * Math.max(4, Math.min(peak, r * 0.34));
        coin(mix(p[0], q[0], v), mix(p[1], q[1], v) - lift, [1, 0.4, 0.2][ghost], ghost || come > 0 ? 1 : 0.7);
      }
    }
  },
};

/* ── Article: letters of a word fading from memory ── */
const forget = {
  draw(g, c, r) { pen(g, 1, 1); text(g, "DONT", (c - 15) / 2, r / 2 - 7); text(g, "FORGET", (c - 23) / 2, r / 2 + 1); },
  after(x, y, b, a, t) { const gone = ease((Math.sin(t * 0.9) - hash(x, y) + 0.35) * 2.2); return b > 0.5 ? [1 - gone * 0.86, 1 - gone] : [hash(x, y + 9) < gone * 0.07 ? 0.4 : b, a]; },
};

export const SCENES = { drift, gostat, chat, wrap, lender, forget };
