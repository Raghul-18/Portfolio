import { useEffect, useRef } from "react";
import { SCENES } from "./scenes";

/* An LED-matrix display. A scene draws an ordinary tiny picture; every pixel
   of it becomes one dot. Red channel = brightness, green = how much accent. */
const clamp = v => Math.max(0, Math.min(1, v));

export default function DotScene({ scene, color, dark, pitch: fixed }) {
  const canvas = useRef(null), look = useRef({ dark, color });
  useEffect(() => { look.current = { dark, color }; }, [dark, color]);

  useEffect(() => {
    const cv = canvas.current, ctx = cv.getContext("2d"), box = cv.parentElement;
    const { draw: picture, after, pitch: fine } = SCENES[scene];
    const small = document.createElement("canvas"), g = small.getContext("2d", { willReadFrequently: true });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -999, y: -999, on: 0, to: 0 };
    let pitch = fixed || 8, w = 0, h = 0, c = 0, r = 0, raf = 0, last = 0, lead = false, t = still ? 4 : 0, born = 0;

    const frame = now => {
      if (!still) raf = requestAnimationFrame(frame);
      if (!c || !r || (now - last < 30 && !still)) return;
      t += still || !lead ? 0 : Math.min(0.05, (now - last) / 1000); last = now;
      if (!born) born = now;
      const grow = still ? 2 : (now - born) / 900;
      g.fillStyle = "#000"; g.fillRect(0, 0, c, r);
      picture(g, c, r, t);
      const px = g.getImageData(0, 0, c, r).data;
      const { dark: night, color: hue } = look.current, ink = night ? [205, 205, 210] : [66, 66, 72];
      const ox = (w - (c - 1) * pitch) / 2, oy = (h - (r - 1) * pitch) / 2;
      mouse.on += (mouse.to - mouse.on) * 0.12;
      ctx.clearRect(0, 0, w, h);
      const rest = new Path2D();
      for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) {
        const show = clamp(grow * 2 - x / c - (y / r) * 0.4);
        if (!show) continue;
        const k = (y * c + x) * 4;
        let b = px[k] / 255, a = px[k] ? px[k + 1] / px[k] : 0;
        if (after) [b, a] = after(x, y, b, a, t, c, r);
        const X = ox + x * pitch, Y = oy + y * pitch, near = clamp(1 - Math.hypot(X - mouse.x, Y - mouse.y) / 80) * mouse.on;
        b = clamp(b + near * 0.3); a = clamp(Math.max(a, near * 0.8));
        if (b < 0.03 && show === 1) { rest.rect(X - pitch * 0.08, Y - pitch * 0.08, pitch * 0.16, pitch * 0.16); continue; }
        ctx.globalAlpha = (0.09 + b * 0.91) * show;
        ctx.fillStyle = `rgb(${ink.map((v, i) => Math.round(v + (hue[i] - v) * a))})`;
        ctx.beginPath(); ctx.arc(X, Y, pitch * (0.1 + 0.33 * b) * show, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 0.13; ctx.fillStyle = `rgb(${ink})`; ctx.fill(rest);
      ctx.globalAlpha = 1;
    };
    const size = new ResizeObserver(() => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = box.clientWidth; h = box.clientHeight; pitch = fixed || (w < 480 ? (fine ? 9 : 6) : fine || 8); c = Math.floor(w / pitch); r = Math.floor(h / pitch);
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      small.width = Math.max(1, c); small.height = Math.max(1, r);
      if (still) frame(performance.now());
    });
    /* only the picture being looked at moves; a neighbour peeking in stays still */
    const seen = new IntersectionObserver(([e]) => { lead = e.intersectionRatio > 0.55; cancelAnimationFrame(raf); if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(frame); } }, { threshold: [0, 0.55, 0.6] });
    const move = e => { const b = box.getBoundingClientRect(), k = w / b.width; mouse.x = (e.clientX - b.left) * k; mouse.y = (e.clientY - b.top) * k; mouse.to = 1; };
    const leave = () => { mouse.to = 0; };
    size.observe(box); seen.observe(box);
    box.addEventListener("pointermove", move); box.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(raf); size.disconnect(); seen.disconnect(); box.removeEventListener("pointermove", move); box.removeEventListener("pointerleave", leave); };
  }, [scene, fixed]);

  return <canvas ref={canvas} aria-hidden="true" className="dot-scene" />;
}
