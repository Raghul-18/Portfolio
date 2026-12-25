import { useEffect, useRef, useState } from "react";
import { tones } from "./palette";
import { patchDisplay, field } from "./patchDots";

const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => { const t = clamp(v); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const out = v => 1 - Math.pow(1 - clamp(v), 3);
const mix = (a, b, k) => a + (b - a) * k;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const inkOf = dark => (dark ? "#dfe3e8" : "#2b3036");
const fit = (cv, w, h) => { const dpr = Math.min(2, devicePixelRatio || 1), g = cv.getContext("2d"); cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); return g; };

/* Draws Patch into its own small canvas; pose(n) gives each frame */
function usePatch(canvas, height, pitch, face, pose, every = 90) {
  const latest = useRef(pose);
  useEffect(() => { latest.current = pose; });
  useEffect(() => {
    const cv = canvas.current, patch = patchDisplay(height, pitch, face), g = fit(cv, patch.w, patch.h);
    cv.style.width = `${patch.w}px`; cv.style.height = `${patch.h}px`;
    let n = 0;
    const draw = () => { g.clearRect(0, 0, patch.w, patch.h); patch.draw(g, 0, 0, latest.current(n++)); };
    draw();
    const t = setInterval(() => { if (!document.hidden) draw(); }, every);
    return () => clearInterval(t);
  }, [canvas, height, pitch, face, every]);
}

/* Blinks one eye, then remembers the other */
const blink = k => (k === 0 || k === 1 ? -1 : k === 3 || k === 4 ? 1 : 0);

/* In the terminal: waddles in after a wrong command and gets worse with each */
export function PatchPeek({ ache }) {
  const canvas = useRef(null), from = useRef(null);
  usePatch(canvas, 118, 1.5, false, n => {
    if (calm()) return { ink: inkOf(true) };
    if (from.current?.ache !== ache) from.current = { ache, n };
    const k = n - from.current.n;
    if (ache === 1 && k < 15) return { ink: inkOf(true), look: -1, step: k * 1.1 };
    if (ache === 1) return { ink: inkOf(true), tilt: Math.sin(k / 9) * 0.05, wink: blink(k % 34 - 20), glitch: k % 26 > 21 ? 0.5 : 0, look: Math.sin(k / 12) };
    return { ink: inkOf(true), hot: tones(true)[0], arms: 1, charge: 0.6 + Math.random() * 0.4, tilt: Math.sin(k * 2) * 0.03, tangle: clamp(k / 10), glitch: k % 9 < 5 ? 1 : 0.3, wide: 1.25, eyes: k % 22 > 14 ? "shut" : "open", look: Math.sin(k) };
  });
  return <div className={`patch-peek ache-${Math.min(ache, 2)}`} aria-hidden="true"><b key={ache}>{ache > 1 ? "!?" : "?"}</b><canvas ref={canvas} /></div>;
}

/* Peeking over the bottom bar on every page, bigger on the first screen. It is
   always a step behind: it waves late, and notices the pointer late. */
export function PatchPerch({ dark, away, onPoke }) {
  const canvas = useRef(null), near = useRef(false), noticed = useRef(0), awake = useRef(0);
  const [first, setFirst] = useState(() => scrollY < innerHeight / 2);
  useEffect(() => {
    const look = () => setFirst(scrollY < innerHeight / 2);
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);
  usePatch(canvas, first ? 64 : 46, 1, true, () => {
    const ink = inkOf(dark);
    if (calm()) return { ink };
    if (!away) awake.current++;
    const n = awake.current;
    noticed.current = near.current ? noticed.current + 1 : 0;
    if (noticed.current > 16) return { ink, hot: tones(dark)[0], charge: 1, eyes: "happy" };
    if (noticed.current > 8) return { ink, hot: tones(dark)[0], charge: 0.5, wide: 1.4, glitch: 0.4 };
    if (noticed.current) return { ink }; // a blank stare
    /* Hello: looks the wrong way, waves, then wonders why it is waving */
    if (n > 8 && n < 20) return { ink, look: 1 };
    if (n >= 20 && n < 46) return { ink, wave: n * 0.9, look: n < 34 ? 0 : -1, tilt: 0.06 };
    if (n >= 46 && n < 54) return { ink, wave: 0, look: -1, wide: 1.25 };
    const beat = n % 70;
    return { ink, tilt: beat > 40 && beat < 60 ? Math.sin((beat - 40) / 20 * Math.PI) * 0.1 : 0, look: beat > 14 && beat < 28 ? -1 : beat > 28 && beat < 40 ? 1 : 0, wink: blink(beat - 4) || blink(beat - 62) };
  });
  const hover = v => () => { near.current = v; };
  return (
    <button className={`patch-perch${away ? " away" : ""}`} onClick={onPoke} onPointerEnter={hover(true)} onPointerLeave={hover(false)} onFocus={hover(true)} onBlur={hover(false)} tabIndex={away ? -1 : 0} aria-label="Poke Patch">
      <canvas ref={canvas} />
    </button>
  );
}

/* When each part starts, in seconds */
const LIFT = 0.7, AWAKE = 2.1, BURST = 4.5, PUZZLED = 5.2, WALK = 8, LEAVE = 2.6, HOME = 8.8, END = 10.6;

/* Its one move: a power surge. It draws the QR code's dots in like current, they
   race around it while the sparks build, and then it overloads: everything flies
   apart. Its screen goes dark, it restarts, sees the mess, sees you, and tiptoes away as
   if it had nothing to do with it. The dots go home behind it. */
export function PatchBlast({ dark, onDone }) {
  const canvas = useRef(null), now = useRef({ dark, onDone });
  useEffect(() => { now.current = { dark, onDone }; });
  useEffect(() => {
    let g = null, w = 0, h = 0, raf = 0, last = 0, t = 0, waited = 0, seenAt = null, dots = null, patch = null;
    const size = () => { w = innerWidth; h = innerHeight; g = fit(canvas.current, w, h); };
    const frame = time => {
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0; last = time;
      const box = field.box?.();
      if (!box) return now.current.onDone();
      if (!dots) {
        /* Wait for the page to finish scrolling to the code */
        waited += dt;
        const settled = seenAt !== null && Math.abs(seenAt - box.top) < 0.5 && box.top < h * 0.7 && box.bottom > h * 0.3;
        seenAt = box.top;
        if ((settled && waited > 0.35) || waited > 2.5) {
          const all = field.take();
          patch = patchDisplay(box.side * 0.6, 2.5);
          dots = all.map((d, i) => ({ ...d, a: Math.atan2(d.y - box.cy, d.x - box.cx) + (Math.random() - 0.5) * 0.7, turn: Math.random() * 6.2832, lane: i % 3, wide: 0.86 + Math.random() * 0.28, far: 0.25 + Math.random() * 0.75, late: Math.random() }));
        }
        raf = requestAnimationFrame(frame);
        return;
      }
      t += dt;
      const night = now.current.dark, hot = tones(night)[0], ink = inkOf(night);
      const cx = box.left + box.cx, cy = box.top + box.cy, reach = Math.min(Math.hypot(w, h) * 0.6, box.side * 1.9);
      const ring = Math.min(box.side * 0.56, (w - cx) * 1.15), rush = Math.max(0, t - LIFT) * 0.9 + Math.pow(Math.max(0, Math.min(t, BURST) - AWAKE), 2) * 0.75;
      const shake = clamp(t / LIFT) * (1 - clamp((t - LIFT) / 0.6)) * 3, flung = out((t - BURST) / 0.9);
      g.clearRect(0, 0, w, h);

      const place = d => {
        const up = ease((t - LIFT * 0.7 - d.late * 0.8) / 1), home = ease((t - HOME - d.late * 0.35) / 1.2);
        const th = d.turn + rush, lean = (d.lane - 1) * 0.5, R = ring * d.wide, ex = Math.cos(th) * R, ey = Math.sin(th) * R * 0.3;
        const ox = cx + ex * Math.cos(lean) - ey * Math.sin(lean), oy = cy + ex * Math.sin(lean) + ey * Math.cos(lean);
        const sway = Math.max(0, t - BURST) * 0.05 * (d.late - 0.5), gap = box.side * 0.3 + d.far * reach;
        let x = mix(box.left + d.x, ox, up), y = mix(box.top + d.y, oy, up);
        x = mix(x, cx + Math.cos(d.a + sway) * gap, flung); y = mix(y, cy + Math.sin(d.a + sway) * gap, flung);
        x = mix(x, box.left + d.x, home) + (Math.random() - 0.5) * shake; y = mix(y, box.top + d.y, home) + (Math.random() - 0.5) * shake;
        const depth = Math.sin(th) * up * (1 - flung), busy = Math.max(up, flung) * (1 - home);
        return { x, y, depth, r: d.r * (1 + depth * 0.35 - busy * 0.22), alpha: d.alpha * (1 - busy * (0.2 - depth * 0.2)) };
      };
      const dab = (d, p) => { g.globalAlpha = p.alpha; g.fillStyle = d.color; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.2832); g.fill(); };
      const front = [];
      for (const d of dots) { const p = place(d); if (p.depth > 0.02) front.push([d, p]); else dab(d, p); }

      /* Waves of force: small ones while it builds, big ones on release */
      const wave = (start, long, size, line) => { const r = (t - start) / long; if (r <= 0 || r >= 1) return; g.globalAlpha = (1 - r) * 0.75; g.strokeStyle = hot; g.lineWidth = line * (1 - r) + 1; g.beginPath(); g.arc(cx, cy, out(r) * size, 0, 6.2832); g.stroke(); };
      for (let i = 0; i < 4; i++) wave(AWAKE + i * 0.55, 0.9, box.side * 0.55, 3);
      for (let i = 0; i < 3; i++) wave(BURST + i * 0.2, 1.1, reach, 7);

      const pop = out((t - LIFT - 0.35) / 0.5);
      g.globalAlpha = 1;
      if (pop > 0 && t < WALK + LEAVE) {
        const tip = clamp((t - WALK) / LEAVE) * 7, gone = (Math.floor(tip) + ease(tip % 1)) / 7, walking = t > WALK, power = t > AWAKE && t < BURST + 0.35;
        const pose = { ink, hot, eyes: "open", look: 0 };
        if (t < AWAKE) { pose.eyes = "happy"; pose.charge = clamp((t - LIFT) / (AWAKE - LIFT)) * 0.6; pose.arms = ease((t - LIFT - 0.5) / 0.6); }
        else if (power) { pose.eyes = "glow"; pose.arms = 1; pose.charge = 1; pose.tilt = Math.sin(t * 30) * 0.02; }
        else if (t < PUZZLED + 0.5) { pose.eyes = "off"; pose.tilt = ease((t - BURST - 0.35) / 0.4) * 0.12; }
        else if (!walking) {
          const k = t - PUZZLED - 0.5; // the mess, the other side of the mess, then you
          pose.tilt = k < 1.3 ? 0.12 : 0; pose.look = k < 0.65 ? -1 : k < 1.3 ? 1 : 0;
          if (k >= 1.3) { pose.wide = 1.35; pose.wink = blink(Math.floor((k - 1.55) / 0.08)); }
        }
        else { pose.look = gone > 0.35 && gone < 0.5 ? -1 : 1; pose.step = tip * Math.PI; pose.tilt = 0.09; pose.arms = 0.45; }
        const lift = power ? Math.sin(clamp((t - AWAKE) / (BURST + 0.35 - AWAKE)) * Math.PI) * patch.h * 0.07 : 0, buzz = power ? 1.6 : 0;
        const x = cx + gone * (w - cx + patch.w), y = cy - lift + (Math.random() - 0.5) * buzz;
        patch.draw(g, x - patch.w * pop / 2 + (Math.random() - 0.5) * buzz, y - patch.h * pop / 2, pose, pop);
        if (t > PUZZLED + 0.5 && t < PUZZLED + 1.8) { g.fillStyle = ink; g.font = `700 ${patch.h * 0.2}px 'Fira Code', monospace`; g.textAlign = "center"; g.fillText("?", x + patch.w * 0.5, y - patch.h * 0.32); }
      }
      front.forEach(([d, p]) => dab(d, p));
      g.globalAlpha = 1;
      if (t >= END) return now.current.onDone();
      raf = requestAnimationFrame(frame);
    };
    const quit = e => { if (e.key === "Escape") now.current.onDone(); };
    size(); raf = requestAnimationFrame(frame);
    window.addEventListener("resize", size); window.addEventListener("keydown", quit);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); window.removeEventListener("keydown", quit); field.give?.(); };
  }, []);
  return <canvas ref={canvas} className="patch-blast" aria-hidden="true" />;
}
