import { useEffect, useRef, useState } from "react";
import { BRIGHT } from "./palette";

/* Where you are on the page: the dino walks the trail as you scroll. */
const STOPS = [
  { id: "hero",     label: "Start" },
  { id: "about",    label: "About" },
  { id: "work",     label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "contact",  label: "Contact" },
];

function Dino({ size = 26, color = "var(--white)" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      <path fill={color} d="M9 0h6v4h-3v1h2v1h-2v5h-1v2H5v-1H4v-1H3v-1H2V9H1V6h1v1h1v1h1V7h2V6h2V5h1z" />
      <path fill="var(--bg)" d="M10 1h1v1h-1z" />
      <path className="leg-a" fill={color} d="M5 13h2v3H5z" />
      <path className="leg-b" fill={color} d="M9 13h2v3H9z" />
    </svg>
  );
}

export default function Journey({ onTravel, onTerminal, onPoke }) {
  const pokes = useRef({ n: 0, at: 0 });
  /* Five quick taps on the dino wake something up */
  const poke = e => {
    const p = pokes.current, quick = e.timeStamp - p.at < 600;
    p.n = quick ? p.n + 1 : 1; p.at = e.timeStamp;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) e.currentTarget.firstChild.animate({ translate: ["0 0", "0 -5px", "0 0"] }, 180);
    if (p.n >= 5) { p.n = 0; onPoke(); }
  };
  const walker = useRef(null), done = useRef(null);
  const [here, setHere] = useState(0);

  useEffect(() => {
    let last = window.scrollY, idle = 0, raf = 0;
    const place = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight, y = window.scrollY;
      const at = STOPS.map((s, i) => {
        const el = document.getElementById(s.id);
        return i === STOPS.length - 1 ? max : Math.min(max - 1, el ? el.offsetTop - 40 : 0);
      });
      at[0] = 0;
      let i = 0;
      while (i < at.length - 2 && y >= at[i + 1]) i++;
      const f = Math.max(0, Math.min(1, (y - at[i]) / Math.max(1, at[i + 1] - at[i])));
      const pos = ((i + f) / (STOPS.length - 1)) * 100;
      walker.current.style.left = done.current.style.width = `${pos}%`;
      if (y !== last) walker.current.dataset.dir = y < last ? "back" : "on";
      last = y;
      setHere(f > 0.7 ? i + 1 : i);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(place);
      walker.current.classList.add("walking");
      clearTimeout(idle);
      idle = setTimeout(() => walker.current?.classList.remove("walking"), 160);
    };
    place();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); clearTimeout(idle); cancelAnimationFrame(raf); };
  }, []);

  return (
    <nav className="journey" aria-label="Page sections">
      <button className="journey-term" onClick={onTerminal} aria-label="Open the terminal"><kbd>/</kbd><span>Open the terminal</span></button>
      <div className="journey-track">
        <div className="journey-line"><i ref={done} /></div>
        <div ref={walker} className="journey-walker" data-dir="on" onClick={poke}><Dino /></div>
        {STOPS.map((s, i) => (
          <button key={s.id} className={`journey-stop${i === here ? " here" : ""}${i < here ? " past" : ""}`} style={{ left: `${(i / (STOPS.length - 1)) * 100}%`, "--stop": BRIGHT[i] }}
            onClick={() => onTravel(s.id)} aria-label={s.label} aria-current={i === here ? "step" : undefined}>
            <i /><span>{s.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
