import { useEffect, useState } from "react";
import RoleMark from "./RoleMark";
import { useSwipe } from "./swipe";

/* One picture and its line of text. With more than one, they take turns in the same place. */
export function RoleShow({ work, on }) {
  const shows = work.shows || [[work.mark, ...work.win]];
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!on || shows.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((i + 1) % shows.length), 8000);
    return () => clearTimeout(t);
  }, [on, i, shows.length]);
  return (
    <>
      <div className="role-show">
        {shows.map(([kind], n) => <div key={kind} className={n === i ? "on" : ""}><RoleMark kind={kind} on={on && n === i} /></div>)}
      </div>
      <div className="role-wins">
        {shows.map(([kind, title, text], n) => <p key={kind} className={`role-win${n === i ? " on" : ""}`} aria-hidden={n !== i}><b>{title}</b><span>{text}</span></p>)}
      </div>
      {shows.length > 1 && (
        <div className="role-turns">
          {shows.map(([kind, title], n) => <button key={kind} className={n === i ? "on" : ""} aria-label={`Show ${title}`} aria-pressed={n === i} onClick={() => setI(n)}><i /></button>)}
        </div>
      )}
    </>
  );
}

export function RolePoints({ work }) {
  const groups = [];
  work.bullets.forEach(b => {
    if (b.startsWith("──")) return groups.push({ title: b.replace(/─/g, "").trim(), items: [] });
    if (!groups.length) groups.push({ items: [] });
    groups.at(-1).items.push(b.split("|"));
  });
  return (
    <div className={`role-groups ${groups.length > 1 ? "split" : "points"}`}>
      {groups.map((g, gi) => (
        <div key={gi}>
          {g.title && <h4>{g.title}</h4>}
          <ul>{g.items.map(([a, b], bi) => <li key={bi}>{b ? <><b>{a}</b>{b}</> : a}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}

/* Phones: one role fills one screen. Swipe between roles, turn a card over for the details. */
export function RoleCards({ work, role, onRole }) {
  const [box, at, go] = useSwipe("roles");
  const [turned, setTurned] = useState(null);
  const here = work[at].id;
  useEffect(() => { onRole(here); }, [here]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (role !== here) go(work.findIndex(w => w.id === role)); }, [role]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="role-line">
        {work.map((w, i) => (
          <button key={w.id} className={i === at ? "on" : ""} style={{ "--tint": w.tint }} aria-current={i === at} onClick={() => go(i)}>
            <small>{w.date.split(" ").pop()}</small><i /><b>{w.company.split(" ")[0]}</b>
          </button>
        ))}
      </div>
      <div className="swipe role-cards" ref={box}>
        {work.map((w, i) => {
          const back = turned === w.id;
          return (
            <article key={w.id} className={`role-card${back ? " back" : ""}`} style={{ "--tint": w.tint }}>
              <header>
                <h3>{w.short || w.company}</h3>
                <span>{w.role.split(",")[0]}</span>
                <small>{w.date}{w.dur && ` – ${w.dur}`}</small>
                <button className="role-turn" aria-expanded={back} onClick={() => setTurned(back ? null : w.id)}>{back ? "Back" : "What I did"}</button>
              </header>
              <div className="role-faces">
                <div className="role-face" inert={back}><p className="role-about">{w.about}</p><RoleShow work={w} on={i === at && !back} /></div>
                <div className="role-face" inert={!back}><RolePoints work={w} /></div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
