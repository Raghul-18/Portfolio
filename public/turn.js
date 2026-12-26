/* Going between the portfolio and Verso turns the whole page like a sheet of
   paper. The fold is the Verso app's own sum (lib/curl.dart). Browsers without
   page-to-page view transitions simply open the link. */
(() => {
  if (location.pathname === "/verso") return location.replace("/verso/" + location.hash); // its files are linked relative to the folder
  const root = document.documentElement, style = document.createElement("style");
  style.textContent = `
    @media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }
    .turning * { view-transition-name: none !important; }
    .turning .turn-leaf { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 99999; pointer-events: none; view-transition-name: turn-leaf !important; }
    .turning::view-transition-group(*) { animation: none; }
    .turning::view-transition-old(root), .turning::view-transition-new(root), .turning::view-transition-new(turn-leaf) { animation: none; opacity: 1; mix-blend-mode: normal; }
    .turning::view-transition-image-pair(root) { isolation: auto; }
    .turning::view-transition-group(turn-leaf) { z-index: 20; }
    .turning[data-turn=over]::view-transition-old(root) { z-index: 2; clip-path: var(--sheet); }
    .turning[data-turn=back]::view-transition-new(root) { z-index: 2; clip-path: var(--sheet); }`;
  document.head.append(style);

  const isVerso = path => path.startsWith("/verso/"), here = () => location.pathname;
  const store = { get: () => { try { return sessionStorage.getItem("turned-from"); } catch { return null; } }, set: v => { try { sessionStorage.setItem("turned-from", v); } catch { /* private mode */ } } };

  addEventListener("pageswap", e => { store.set(here()); if (e.viewTransition) root.classList.add("turning"); });

  addEventListener("pagereveal", e => {
    const from = store.get(), vt = e.viewTransition;
    if (!vt) return root.classList.remove("turning");
    if (from === null || isVerso(from) === isVerso(here())) { root.classList.remove("turning"); return vt.skipTransition(); }
    const over = isVerso(here()), leaf = document.createElement("canvas");
    leaf.className = "turn-leaf";
    root.dataset.turn = over ? "over" : "back";
    root.style.setProperty("--sheet", over ? "none" : "inset(0 100% 0 0)");
    root.classList.add("turning");
    root.append(leaf);
    vt.ready.then(() => turn(leaf, over, vt), () => {});
    vt.finished.finally(() => { leaf.remove(); root.classList.remove("turning"); root.style.removeProperty("--sheet"); delete root.dataset.turn; });
  });

  /* the part of a polygon on one side of the fold */
  const half = (poly, d, side) => {
    const out = [];
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length], x = d(a) * side, y = d(b) * side;
      if (x >= 0) out.push(a);
      if ((x >= 0) !== (y >= 0)) { const k = x / (x - y); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
    });
    return out;
  };

  function turn(cv, over, vt) {
    const W = cv.clientWidth || innerWidth, H = cv.clientHeight || innerHeight, dpr = Math.min(1.5, devicePixelRatio || 1), c = cv.getContext("2d");
    cv.width = W * dpr; cv.height = H * dpr;
    const time = W < 700 ? 850 : 1150, far = 200, page = [[0, 0], [W, 0], [W, H], [0, H]], wide = [[-far, -far], [W + far, -far], [W + far, H + far], [-far, H + far]];
    /* the browser ends a transition when nothing animates, so hold it open until the page has landed */
    const hold = root.animate([{ opacity: 1 }, { opacity: 1 }], { duration: time * 4, pseudoElement: "::view-transition" });
    const trace = q => { c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
    const paper = k => `rgb(${[232, 221, 200].map(v => Math.min(255, Math.round(v * k))).join()})`;
    let start = 0;
    const frame = now => {
      start ||= now;
      const k = Math.min(1, (now - start) / time), e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2, t = over ? e : 1 - e;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      const to = [W - 2 * W * t, H - H * 0.16 * Math.sin(Math.PI * t)], vx = W - to[0], vy = H - to[1], len = Math.hypot(vx, vy) || 1, nx = vx / len, ny = vy / len, mx = (W + to[0]) / 2, my = (H + to[1]) / 2;
      const d = p => (p[0] - mx) * nx + (p[1] - my) * ny, kept = half(wide, d, -1), gone = half(wide, d, 1);
      root.style.setProperty("--sheet", t <= 0 ? "none" : t >= 1 ? "inset(0 100% 0 0)" : `polygon(${kept.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join()})`);
      if (t > 0 && t < 1) {
        const flap = half(page.map(p => { const s = 2 * d(p); return [p[0] - nx * s, p[1] - ny * s]; }), d, -1);
        c.save(); trace(gone); c.clip();
        let s = c.createLinearGradient(mx, my, mx + nx * 140, my + ny * 140);
        s.addColorStop(0, "rgba(0,0,0,.38)"); s.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = s; c.fillRect(0, 0, W, H); c.restore();
        if (flap.length > 2) {
          const deep = Math.min(len / 2, W * 0.6);
          c.save(); trace(kept); c.clip(); c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 40 * dpr; trace(flap);
          s = c.createLinearGradient(mx, my, mx - nx * deep, my - ny * deep);
          s.addColorStop(0, paper(0.72)); s.addColorStop(0.18, paper(0.97)); s.addColorStop(0.45, paper(1.03)); s.addColorStop(1, paper(0.92));
          c.fillStyle = s; c.fill(); c.restore();
        }
      }
      if (k < 1) requestAnimationFrame(frame); else { hold.cancel(); vt.skipTransition(); }
    };
    requestAnimationFrame(frame);
  }

  /* Verso's pages get a way back, beside their pause button */
  if (isVerso(here())) {
    style.textContent += `
      .to-portfolio { position: fixed; right: 16px; bottom: 16px; z-index: 6; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 18px 0 14px; border-radius: 22px; background: #0d0d0e; color: #f3f1ec; font: 500 14px/1 var(--font-ui, system-ui, sans-serif); text-decoration: none; box-shadow: 0 0 0 1px #ffffff2e; }
      .halt:not([hidden]) ~ .to-portfolio { right: 68px; }
      @media print { .to-portfolio { display: none; } }`;
    addEventListener("DOMContentLoaded", () => document.body.insertAdjacentHTML("beforeend", `<a class="to-portfolio" data-portfolio href="/#projects"><span aria-hidden="true">←</span> Raghul’s portfolio</a>`));
  }

  /* The way back returns to the exact place it was left, when there is one */
  addEventListener("click", e => {
    const link = e.target.closest?.("a[data-portfolio]"), nav = window.navigation;
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || !nav?.entries) return;
    const list = nav.entries(), at = list.findLastIndex((x, i) => i < nav.currentEntry.index && x.url && !isVerso(new URL(x.url).pathname));
    if (at >= 0) { e.preventDefault(); nav.traverseTo(list[at].key); }
  });
})();
