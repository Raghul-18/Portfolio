import { useEffect, useRef } from "react";

/* A small dot picture of what each role achieved, in white on the
   company's colour, or the other way round. Each returns how full a dot is, 0 to 1. */
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => { const t = clamp(v); return t * t * (3 - 2 * t); };

/* land, as [from, to] longitudes for every 10 degrees of latitude */
const LAND = {
  7: [[-120, -80], [-58, -20], [55, 60], [88, 112], [140, 150]], 6: [[-166, -64], [-53, -40], [-23, -14], [12, 30], [32, 178]],
  5: [[-130, -60], [-8, -1], [7, 138], [156, 162]], 4: [[-124, -62], [-1, 28], [28, 38], [40, 142]],
  3: [[-120, -76], [-6, 10], [22, 27], [30, 120], [126, 129], [134, 140]], 2: [[-112, -98], [-82, -80], [-15, 57], [60, 92], [94, 120]],
  1: [[-100, -88], [-17, 40], [43, 53], [74, 80], [95, 108], [120, 123]], 0: [[-77, -52], [-9, 48], [79, 82], [96, 103], [110, 118]],
  "-1": [[-80, -35], [12, 39], [103, 107], [112, 116], [120, 123], [135, 148]], "-2": [[-76, -39], [12, 40], [44, 50], [125, 144]],
  "-3": [[-70, -42], [14, 35], [44, 47], [114, 153]], "-4": [[-72, -54], [18, 28], [116, 122], [136, 150]], "-5": [[-74, -66], [168, 172]],
};
const DEG = Math.PI / 180, TILT = 0.4;
const isLand = (lat, lon) => (LAND[Math.floor(lat / 10)] || []).some(([a, b]) => lon >= a && lon <= b);
/* where invoices land */
const PINS = [[25, 55], [51, 10], [4, 102], [24, 45], [13, 80], [48, 2]].map(([la, lo]) => ({ la: la * DEG, lo: lo * DEG }));

/* how long each record's bar is, edit after edit */
const SIZES = [0.55, 0.95, 0.4, 0.75, 1, 0.6, 0.85];

const MARKS = {
  /* one platform, many countries: invoices circle the globe and land where they are due */
  globe(x, y, t, c, r) {
    const R = Math.min(r / 2 - 1.2, c * 0.33), px = x - (c - 1) / 2, py = y - (r - 1) / 2, q = Math.hypot(px, py);
    const spin = 55 * DEG + t * 0.24;
    /* the ring of invoices, tipped over a little */
    const A = c / 2 - 3.4, B = R * 0.36, lean = -0.2, ox = px * Math.cos(lean) + py * Math.sin(lean), oy = py * Math.cos(lean) - px * Math.sin(lean);
    /* pages step from dot to dot, so their edges stay sharp */
    for (let i = 0; i < 5; i++) {
      const at = t * 0.42 + (i * 6.2832) / 5, ex = Math.cos(at) * A, ey = Math.sin(at) * B, front = Math.sin(at) > 0;
      if (!front && q < R + 0.6) continue;
      const cx = Math.round((c - 1) / 2 + ex * Math.cos(lean) - ey * Math.sin(lean)), cy = Math.round((r - 1) / 2 + ey * Math.cos(lean) + ex * Math.sin(lean));
      const dx = x - cx, dy = y - cy, w = front ? 2 : 1, h = front ? 3 : 2;
      if (Math.abs(dx) <= w && Math.abs(dy) <= h) {
        if (!front) return 0.8;
        return (dx === 2 && dy === -3) || (Math.abs(dx) < 2 && (dy === -1 || dy === 1)) ? 0.1 : 1;
      }
      if (Math.abs(dx) <= w + 1 && Math.abs(dy) <= h + 1) return 0;
    }
    const path = Math.abs(Math.hypot(ox / A, oy / B) - 1) * B < 0.55 && (oy > 0 || q > R + 0.6) ? 0.34 : 0;
    if (q > R) return path;
    const land = (ax, ay) => {
      const n = Math.min(0.9999, Math.hypot(ax, ay)), z = Math.sqrt(1 - n * n), Y = -ay, up = Y * Math.cos(TILT) + z * Math.sin(TILT), z2 = z * Math.cos(TILT) - Y * Math.sin(TILT);
      const lat = Math.asin(Math.max(-1, Math.min(1, up))), lon = Math.atan2(ax, z2) + spin;
      return [lat, Math.atan2(Math.sin(lon), Math.cos(lon)), z];
    };
    let ground = 0;
    for (const [sx, sy] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) { const [la, lo] = land((px + sx) / R, (py + sy) / R); ground += isLand(la / DEG, lo / DEG) ? 0.25 : 0; }
    const [la, lo, z] = land(px / R, py / R);
    let v = Math.max(0.2, clamp(1 - Math.abs(q - R + 0.6)) * 0.5) * (1 - ground) + ground * (0.62 + 0.3 * z);
    PINS.forEach((p, i) => {
      const far = Math.acos(Math.max(-1, Math.min(1, Math.sin(la) * Math.sin(p.la) + Math.cos(la) * Math.cos(p.la) * Math.cos(lo - p.lo)))), age = (t * 0.32 + i * 0.37) % 2;
      if (age > 1) return;
      const ring = clamp(1 - Math.abs(far - age * 0.5) * 11) * (1 - age);
      v = Math.max(v, ring * 1.1, clamp(1.6 - far * 13) * (1 - age * age));
    });
    return Math.max(clamp(v), path);
  },
  /* two systems holding the same records: an edit on either side crosses over */
  sync(x, y, t, c, r) {
    const gap = Math.max(1, Math.min(3, Math.floor((r - 20) / 3))), top = Math.floor((r - 20 - gap * 3) / 2), n = Math.floor((y - top) / (5 + gap)), row = y - top - n * (5 + gap);
    if (y < top || n > 3 || row > 4) return 0;
    const box = Math.round(c * 0.27), T = 4.8, now = t + ((n * 3) % 4) * 1.2 + T, k = Math.floor(now / T), u = now - k * T, right = (k + n) % 2 === 0;
    const size = i => Math.round(box * SIZES[(i + n * 3) % SIZES.length]);
    if (x < box || x >= c - box) {
      const since = u - ((x < box) === right ? 0.2 : 2.3), at = x < box ? x : x - (c - box);
      if (at >= size(k - 1) + (size(k) - size(k - 1)) * ease(since / 0.4)) return 0.2;
      return 0.62 + (since > 0 ? 0.38 * Math.exp(-since * 1.3) : 0);
    }
    const from = box + 3, to = c - box - 4, go = (u - 0.7) / 1.5, head = Math.round(from + (to - from) * ease(go)), at = right ? x : from + to - x;
    if (at < from - 2 || at > to + 2) return 0;
    if (go > 0 && go < 1 && Math.abs(at - head) <= 2) return Math.abs(at - head) < 2 && (row === 1 || row === 3) ? 0.15 : 1;
    if (row !== 2) return 0;
    return go > 0 && go < 1 && at < head ? 0.2 + 0.5 * clamp(1 - (head - at) / 9) : 0.2;
  },
  /* the same request before and after: the second takes 40% of the time */
  latency(x, y, t, c, r) {
    const half = Math.floor(r / 2), slow = y < half, row = slow ? y : y - half - (r % 2);
    if (row < 0 || row >= half - 1) return 0;
    const run = ((t % 4.6) / 2.6) * c, full = slow ? c : Math.round(c * 0.4), head = Math.min(run, full);
    return x < full ? (x < head ? 1 : 0.28) : 0.12;
  },
  /* a price moving along */
  market(x, y, t, c, r) {
    const k = x * 0.28 + t * 0.9, top = r * (0.48 + 0.24 * Math.sin(k) + 0.13 * Math.sin(k * 2.3 + 1) + 0.08 * Math.sin(k * 5.1)), up = r - 1 - y;
    return up > top ? 0.1 : up > top - 1 ? 1 : 0.42;
  },
  /* a request going from the interface to the server and back */
  layers(x, y, t, c, r) {
    const pos = (1 - Math.cos(t * 1.5)) / 2 * (r - 1), wide = 0.55 + 0.45 * (y / Math.max(1, r - 1));
    if (Math.abs(x - (c - 1) / 2) > (c / 2) * wide) return 0;
    return 0.26 + 0.74 * ease(1 - Math.abs(y - pos) / 1.6);
  },
};

export default function RoleMark({ kind, on }) {
  const canvas = useRef(null);
  useEffect(() => {
    if (!on) return;
    const cv = canvas.current, ctx = cv.getContext("2d"), P = kind === "globe" || kind === "sync" ? 7 : 11, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const color = getComputedStyle(cv).color;
    let raf = 0, w = 0, h = 0, t = still ? 2 : 0, last = 0;
    const paint = now => {
      if (!still) raf = requestAnimationFrame(paint);
      if (!still && now - last < 30) return;
      if (!still) t += last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const c = Math.floor(w / P), r = Math.floor(h / P);
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = color; ctx.beginPath();
      for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) {
        const v = MARKS[kind](x, y, t, c, r), R = P * (0.09 + 0.33 * v), X = (x + 0.5) * (w / c), Y = (y + 0.5) * (h / r);
        ctx.moveTo(X + R, Y); ctx.arc(X, Y, R, 0, 6.2832);
      }
      ctx.fill();
    };
    const size = new ResizeObserver(() => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still) paint(0);
    });
    const seen = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = 0; raf = requestAnimationFrame(paint); } });
    size.observe(cv); seen.observe(cv);
    return () => { cancelAnimationFrame(raf); size.disconnect(); seen.disconnect(); };
  }, [kind, on]);
  return <canvas ref={canvas} className={`role-mark ${kind}`} aria-hidden="true" />;
}
