import { useEffect, useRef, useState } from "react";
import { tones } from "./palette";
import { QR } from "./qrMatrix";
import { field } from "./patchDots";

const N = QR.length;
const QUIET = 4; // empty columns a scanner needs beside the code
const CORNERS = [[0, 0], [N - 7, 0], [0, N - 7]];
const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
const clamp = v => Math.max(0, Math.min(1, v));
const ease = t => 1 - Math.pow(1 - clamp(t), 3);
const hash = (x, y) => { const s = Math.sin(x * 12.99 + y * 78.23) * 43758.5453; return s - Math.floor(s); };
const inCorner = (x, y) => CORNERS.some(([cx, cy]) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7);

const TAP = window.matchMedia("(hover: none), (pointer: coarse)").matches ? "tap" : "click";

/* A working QR code set into the page. Left alone, the snake only lights up the
   dots it passes, so the code always scans. Click (or press Enter) to steer it
   and eat them; the code is made whole again when the game ends. */

export default function SnakeField({ dark, held = false }) {
  const stage = useRef(null), canvas = useRef(null), api = useRef({}), night = useRef(dark);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const wait = useRef({ held });
  useEffect(() => { wait.current.held = held; }, [held]);
  useEffect(() => { night.current = dark; api.current.paint?.(); }, [dark]);

  useEffect(() => {
    const el = stage.current, cv = canvas.current, ctx = cv.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, m = 0, cols = 0, rows = 0, ox = 0, oy = 0, qx = 0, qy = 0;
    let food = new Map(), snake = [], prev = [], dir = [1, 0], turns = [], path = [], grow = 0;
    let raf = 0, clock = 0, last = 0, acc = 0, play = false, eaten = 0, crash = -9, ready = false, lent = false;

    const key = (x, y) => y * 1000 + x;
    const wall = (x, y) => x < 0 || y < 0 || x >= cols || y >= rows || inCorner(x - qx, y - qy);
    const onBody = (x, y) => snake.some(s => s[0] === x && s[1] === y);

    const layout = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = el.clientWidth; h = el.clientHeight; ready = w > N && h > N;
      if (!ready) return;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      m = Math.min(h / N, w / N) * 0.998;
      cols = Math.floor(w / m); rows = Math.floor(h / m);
      ox = w - cols * m; oy = (h - rows * m) / 2;
      qx = cols - N; qy = Math.floor((rows - N) / 2);
      el.parentElement.style.setProperty("--qr", `${Math.round(N * m)}px`);
      food = new Map();
      QR.forEach((row, y) => [...row].forEach((c, x) => { if (c === "#" && !inCorner(x, y)) food.set(key(x + qx, y + qy), { x: x + qx, y: y + qy, born: 0.2 + hash(x, y) * 1.3, gone: false, a: 1, code: true }); }));
      for (let x = 0; x < qx - QUIET; x++) for (let y = 0; y < rows; y++) {
        const near = (x + 1) / (qx - QUIET + 1);
        if (hash(x + 40, y) < 0.5 * near * near) food.set(key(x, y), { x, y, born: 0.6 + (1 - near) * 1.2, gone: false, a: 0.15 + near * 0.7 });
      }
      reset();
    };
    const reset = () => {
      const y = qy + 8;
      snake = Array.from({ length: 7 }, (_, i) => [qx + 6 - i, y]).filter(([x]) => x >= 0);
      prev = snake.map(s => [...s]); dir = [1, 0]; turns = []; path = []; grow = 0;
    };

    /* Autopilot: pick a dot somewhere, then take the shortest free route to it */
    const route = () => {
      const open = [...food.values()].filter(f => !f.gone);
      if (!open.length) return [];
      const goal = open[Math.floor(Math.random() * open.length)], blocked = new Set(snake.map(s => key(s[0], s[1])));
      const from = new Map([[key(snake[0][0], snake[0][1]), null]]), line = [snake[0]];
      for (let i = 0; i < line.length; i++) {
        const [x, y] = line[i];
        if (x === goal.x && y === goal.y) {
          const out = [];
          for (let k = key(x, y); from.get(k); k = key(...from.get(k))) out.unshift([k % 1000, Math.floor(k / 1000)]);
          return out;
        }
        for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
          const a = x + dx, b = y + dy, k = key(a, b);
          if (!wall(a, b) && !blocked.has(k) && !from.has(k)) { from.set(k, [x, y]); line.push([a, b]); }
        }
      }
      return [];
    };

    const step = () => {
      const [hx, hy] = snake[0];
      let next;
      if (play) {
        const t = turns.shift();
        if (t && (t[0] !== -dir[0] || t[1] !== -dir[1])) dir = t;
        next = [(hx + dir[0] + cols) % cols, (hy + dir[1] + rows) % rows];
        if (wall(...next) || onBody(...next)) { crash = clock; stop(); return; }
      } else {
        if (!path.length || onBody(...path[0])) path = route();
        next = path.shift();
        if (!next) { if (snake.length > 3) { prev = snake.map(s => [...s]); snake.pop(); } else reset(); return; }
        dir = [next[0] - hx, next[1] - hy];
      }
      prev = snake.map(s => [...s]);
      snake.unshift(next);
      const f = food.get(key(...next));
      if (f && !f.gone) {
        if (play || !f.code) { f.gone = true; f.born = clock + 14 + Math.random() * 8; }
        if (play) { eaten++; setScore(eaten); grow++; } else if (snake.length < 14) grow++;
      }
      if (grow > 0) grow--; else snake.pop();
    };
    const start = () => { reset(); play = true; eaten = 0; setScore(0); setPlaying(true); };
    const stop = () => { if (!play) return; play = false; setPlaying(false); setBest(b => Math.max(b, eaten)); food.forEach(f => { if (f.gone) f.born = clock + hash(f.x, f.y) * 0.5; }); reset(); };

    const paint = () => {
      if (!ready) return;
      if (lent) { ctx.clearRect(0, 0, w, h); return; }
      const lit = night.current, ink = lit ? [158, 158, 163] : [92, 92, 97], hot = tones(lit)[0];
      const X = x => ox + (x + 0.5) * m, Y = y => oy + (y + 0.5) * m;
      ctx.clearRect(0, 0, w, h); ctx.globalAlpha = 1;

            CORNERS.forEach(([cx, cy], i) => {
        const p = still ? 1 : ease((clock - 0.2 - i * 0.15) / 0.9), hit = clamp(1 - (clock - crash) / 0.6);
        ctx.globalAlpha = p; ctx.strokeStyle = hit ? hot : `rgb(${ink})`; ctx.lineWidth = m;
        ctx.beginPath(); ctx.roundRect(ox + (qx + cx + 0.5) * m, oy + (qy + cy + 0.5) * m, m * 6, m * 6, m * 2); ctx.stroke();
        ctx.fillStyle = hot;
        for (let a = 0; a < 9; a++) {
          const pulse = 0.48 + 0.03 * Math.sin(clock * 2 - (a % 3) - Math.floor(a / 3) + i);
          ctx.beginPath(); ctx.arc(X(qx + cx + 2 + (a % 3)), Y(qy + cy + 2 + Math.floor(a / 3)), m * pulse * p, 0, 6.2832); ctx.fill();
        }
      });

      const k = clamp(acc / pace());
      ctx.fillStyle = `rgb(${ink})`;
      food.forEach(f => {
        if (f.gone) { if (clock > f.born && !onBody(f.x, f.y)) f.gone = false; else return; }
        const p = still ? 1 : ease((clock - f.born) / 0.5);
        if (!p) return;
        ctx.globalAlpha = p * f.a;
        ctx.beginPath(); ctx.arc(X(f.x), Y(f.y), m * 0.49 * p, 0, 6.2832); ctx.fill();
      });

      /* Body: gliding between cells, fading towards the tail. Between the dots of
         the code it shrinks to a speck, too small for a scanner to take for one. */
      const full = c => play || c[0] < qx - QUIET || food.get(key(...c))?.gone === false ? 1 : 0.4;
      const sizes = snake.map((s, i) => { const b = prev[i] || prev[prev.length - 1] || s; return full(b) * (1 - k) + full(s) * k; });
      const pts = snake.map((s, i) => {
        const b = prev[i] || prev[prev.length - 1] || s;
        return Math.abs(s[0] - b[0]) + Math.abs(s[1] - b[1]) > 1 ? s : [b[0] + (s[0] - b[0]) * k, b[1] + (s[1] - b[1]) * k];
      });
      const shown = still ? 1 : ease((clock - 1.2) / 0.6);
      for (let i = pts.length - 1; i >= 0; i--) {
        const f = 1 - i / pts.length;
        ctx.globalAlpha = (0.25 + 0.75 * f) * shown; ctx.fillStyle = hot;
        ctx.beginPath(); ctx.arc(X(pts[i][0]), Y(pts[i][1]), m * (0.38 + 0.13 * f) * sizes[i], 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = shown; ctx.fillStyle = lit ? "#121212" : "#fff";
      ctx.beginPath(); ctx.arc(X(pts[0][0]) + dir[0] * m * 0.14, Y(pts[0][1]) + dir[1] * m * 0.14, m * 0.13 * sizes[0], 0, 6.2832); ctx.fill();
      ctx.globalAlpha = 1;
    };
    const pace = () => (play ? Math.max(0.075, 0.125 - eaten * 0.0006) : 0.15);
    const loop = now => {
      raf = requestAnimationFrame(loop);
      if (!ready) return;
      if (wait.current.held || lent) { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt;
      if (clock > 1.8) acc += dt;
      while (acc >= pace()) { acc -= pace(); step(); }
      paint();
    };

    /* Every dot as drawn, for Patch to throw around */
    const inventory = () => {
      const ink = night.current ? "rgb(158,158,163)" : "rgb(92,92,97)", hot = tones(night.current)[0], all = [];
      const add = (x, y, color, alpha, r = 0.49) => all.push({ x: ox + (x + 0.5) * m, y: oy + (y + 0.5) * m, r: r * m, color, alpha });
      food.forEach(f => { if (!f.gone) add(f.x, f.y, ink, f.a); });
      CORNERS.forEach(([cx, cy]) => {
        for (let a = 0; a < 9; a++) add(qx + cx + 2 + (a % 3), qy + cy + 2 + Math.floor(a / 3), hot, 1);
        for (let a = 0; a < 7; a++) for (let b = 0; b < 7; b++) {
          const ex = a === 0 || a === 6, ey = b === 0 || b === 6, pull = ex && ey ? 0.55 : 0;
          if (ex || ey) add(qx + cx + a + (a ? -pull : pull), qy + cy + b + (b ? -pull : pull), ink, 1, 0.52);
        }
      });
      snake.forEach((s, i) => add(s[0], s[1], hot, 1 - i / snake.length, food.get(key(...s))?.gone === false ? 0.49 : 0.18));
      return all;
    };
    field.box = () => {
      if (!ready) return null;
      const r = cv.getBoundingClientRect();
      return { left: r.left, top: r.top, bottom: r.bottom, cx: ox + (qx + N / 2) * m, cy: oy + (qy + N / 2) * m, side: N * m };
    };
    field.take = () => { stop(); const all = inventory(); lent = true; paint(); return all; };
    field.give = () => { if (lent) clock = Math.max(clock, 3); lent = false; paint(); }; // already grown in

    const size = new ResizeObserver(() => { layout(); paint(); });
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (!e.isIntersecting) stop();
      else if (still) paint();
      else { last = performance.now(); raf = requestAnimationFrame(loop); }
    });
    const onKey = e => {
      if (!play) return;
      if (e.key === "Escape") return stop();
      const d = DIRS[e.key] || DIRS[e.key.toLowerCase()];
      if (!d) return;
      e.preventDefault();
      if (turns.length < 3) turns.push(d);
    };
    let touch = null;
    const down = e => { touch = [e.clientX, e.clientY]; };
    const move = e => {
      if (!play || !touch) return;
      const dx = e.clientX - touch[0], dy = e.clientY - touch[1];
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
      turns = [Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]];
      touch = [e.clientX, e.clientY];
    };
    const up = () => { touch = null; };
    layout();
    api.current = { start: () => { if (ready && !play && !still && !lent) start(); }, paint };
    size.observe(el); seen.observe(el);
    window.addEventListener("keydown", onKey);
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
    return () => {
      field.box = field.take = field.give = null;
      cancelAnimationFrame(raf); size.disconnect(); seen.disconnect(); window.removeEventListener("keydown", onKey);
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <div className="snake" style={held ? { visibility: "hidden" } : undefined}>
      <div className="snake-label">
        <a href="https://www.linkedin.com/in/raghul-prasanth/" target="_blank" rel="noopener noreferrer">scan for LinkedIn</a>
        <span role="status">{playing ? `${score} eaten` : best ? `best ${best}, ${TAP} to retry` : `${TAP} to play snake`}</span>
      </div>
      <button ref={stage} className={`snake-stage${playing ? " playing" : ""}`} onClick={() => api.current.start()} aria-label="Play snake with the arrow keys or by swiping"><canvas ref={canvas} aria-hidden="true" /></button>
    </div>
  );
}
