import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/* A row of cards you swipe through: which one is in front, and how to go to another */
export function useSwipe(key) {
  const box = useRef(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => {
      const kids = [...el.children], start = kids[0]?.offsetLeft ?? 0;
      if (el.scrollWidth <= el.clientWidth + 2) return setAt(0);
      if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2) return setAt(kids.length - 1);
      const far = kids.map(k => Math.abs(k.offsetLeft - start - el.scrollLeft));
      setAt(far.indexOf(Math.min(...far)));
    };
    el.scrollLeft = 0;
    read();
    el.addEventListener("scroll", read, { passive: true });
    return () => el.removeEventListener("scroll", read);
  }, [key]);
  const go = useCallback(i => {
    const el = box.current, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (el?.children[i]) el.scrollTo({ left: el.children[i].offsetLeft - el.children[0].offsetLeft, behavior: calm ? "instant" : "smooth" });
  }, []);
  return [box, at, go];
}

export function useMedia(query) {
  return useSyncExternalStore(
    cb => { const m = matchMedia(query); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia(query).matches,
    () => false, // while pre-rendering
  );
}
