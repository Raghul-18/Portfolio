import { useEffect, useRef } from "react";
import { BRIGHT } from "./palette";
import { QR } from "./qrMatrix";

const N = QR.length, CORNERS = [[0, 0], [N - 7, 0], [0, N - 7]], HOT = BRIGHT[0];
const clamp = v => Math.max(0, Math.min(1, v));
const inOut = v => { const t = clamp(v); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const hash = (x, y) => { const s = Math.sin(x * 12.99 + y * 78.23) * 43758.5453; return s - Math.floor(s); };
const inCorner = (x, y) => CORNERS.some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
const DOTS = QR.flatMap((row, y) => [...row].flatMap((ch, x) => (ch === "#" && !inCorner(x, y) ? [[x, y]] : [])));

const APPEAR = 0.9, HOLD = 0.35, MOVE = 1.6;

/* Every dot, with its own way out: mostly straight away from the middle, some
   further and larger than others, so the burst has depth. */
const BITS = [...DOTS.map(d => [...d, false]), ...CORNERS.flatMap(([a, b]) => Array.from({ length: 9 }, (_, i) => [a + 2 + (i % 3), b + 2 + Math.floor(i / 3), true]))].map(([x, y, hot]) => {
  const dx = x + 0.5 - N / 2, dy = y + 0.5 - N / 2, k = hash(x, y), k2 = hash(y + 9, x + 3);
  return { dx, dy, hot, a: Math.atan2(dy, dx) + (k - 0.5) * 0.9, far: 0.06 + k2 * 0.98, big: 0.5 + k * 1.3, late: Math.hypot(dx, dy) / N * 0.16 + k * 0.05 };
});

/* Opening: the pattern fades in at the centre, then bursts apart in every
   direction as the page appears and the hero grows its own pattern. */
export default function Intro({ dark, onReveal, onDone }) {
  const canvas = useRef(null), back = useRef(null), calls = useRef({ onReveal, onDone, dark });
  useEffect(() => { calls.current = { onReveal, onDone, dark }; });

  useEffect(() => {
    const cv = canvas.current, ctx = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
    let raf = 0, last = 0, t = 0, revealed = false, over = false, w = 0, h = 0;
    const fit = () => { w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const finish = () => { if (over) return; over = true; if (!revealed) calls.current.onReveal(); calls.current.onDone(); };
    const reveal = () => { revealed = true; calls.current.onReveal(); };
    const draw = now => {
      t += last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      if (t > APPEAR + HOLD && !revealed) reveal();
      const run = clamp((t - APPEAR - HOLD) / MOVE), night = calls.current.dark;
      const show = inOut(t / APPEAR), m = Math.min(w * 0.7, h * 0.46) / N * (0.94 + 0.06 * show), reach = Math.hypot(w, h) * 0.6;
      back.current.style.opacity = 1 - inOut((run - 0.05) / 0.6);
      ctx.clearRect(0, 0, w, h);
      const ring = clamp(run / 0.16);
      ctx.strokeStyle = night ? "rgba(255,255,255,.15)" : "rgba(0,0,0,.15)"; ctx.lineWidth = m * (1 - ring * 0.7); ctx.globalAlpha = show * (1 - ring);
      if (ring < 1) for (const [cx, cy] of CORNERS) {
        const q = 1 + ring * 0.35, s = 6 * m * (1 + ring * 0.25);
        ctx.beginPath(); ctx.roundRect(w / 2 + (cx + 3.5 - N / 2) * m * q - s / 2, h / 2 + (cy + 3.5 - N / 2) * m * q - s / 2, s, s, m * 2); ctx.stroke();
      }
      const grey = night ? "rgb(122,122,126)" : "rgb(138,138,142)";
      for (const b of BITS) {
        const u = clamp((run - b.late) / 0.79), go = 1 - Math.pow(1 - u, 3), fly = go * b.far * reach;
        const v = 1 - inOut((u - 0.12) / 0.88); if (v <= 0) continue;
        ctx.globalAlpha = show * v * (b.hot ? 1 : 0.74); ctx.fillStyle = b.hot ? HOT : grey;
        ctx.beginPath(); ctx.arc(w / 2 + b.dx * m + Math.cos(b.a) * fly, h / 2 + b.dy * m + Math.sin(b.a) * fly, m * 0.48 * (1 + (b.big - 1) * go), 0, 6.2832); ctx.fill();
      }
      if (t >= APPEAR + HOLD + MOVE) finish(); else raf = requestAnimationFrame(draw);
    };
    fit(); raf = requestAnimationFrame(draw);
    const stuck = setTimeout(finish, 6000), quit = ["pointerdown", "keydown", "wheel", "touchmove"];
    quit.forEach(e => window.addEventListener(e, finish, { passive: true })); window.addEventListener("resize", finish);
    return () => { cancelAnimationFrame(raf); clearTimeout(stuck); quit.forEach(e => window.removeEventListener(e, finish)); window.removeEventListener("resize", finish); };
  }, []);

  return <div className="intro" aria-hidden="true"><div ref={back} className="intro-back" /><canvas ref={canvas} /></div>;
}
