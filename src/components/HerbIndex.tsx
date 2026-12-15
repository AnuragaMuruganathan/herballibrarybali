"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { dishById, dishImg, herbs } from "@/lib/menu";
import { idr } from "@/lib/site";
import { Arrow, Back } from "./Icons";
import { FILL, Img } from "./Img";
import { Leaf } from "./Logo";
import { useReveal } from "./useReveal";
import { dragTurn, useRotor } from "./useRotor";

const N = herbs.length;
const PLACES = 8;                    // cards standing on the table
const FIRST = herbs.findIndex((h) => h.name === "Moringa");
const BACKS = ["#A5CD39", "#00726C", "#D8EA9F", "#004743", "#F9FCF9", "#005D59", "#A5CD39", "#00332F"];
const light = (c: string) => ["#A5CD39", "#D8EA9F", "#F9FCF9"].includes(c);
const mod = (a: number, n: number) => ((a % n) + n) % n;
const wide = () => window.matchMedia("(min-width: 1024px)").matches;

/** From place `from` on, the table carries the dishes of `herb`, with its first dish at place `zero`. */
type Part = { from: number; herb: number; zero: number };
/** Every place belongs to the newest name. */
const newest = (p: Part[]) => (p.length > 1 ? [{ ...p[p.length - 1], from: -Infinity }] : p);
const dishAt = (parts: Part[], k: number) => {
  const p = parts.findLast((q) => q.from <= k) ?? parts[0];
  const ids = herbs[p.herb].dishes;
  return dishById.get(ids[mod(k - p.zero, ids.length)])!;
};

/**
 * Two wheels. Names sit on a drum; their dishes stand on a turning table. The table turns by itself while it is on
 * screen, and after a few dishes the drum moves on to the next name. Resting the pointer on a card or on the drum holds
 * it, choosing a name keeps that name, and turning the table by hand stops it until the section is next visited.
 */
export function HerbIndex() {
  const [herb, setHerb] = useState(FIRST);
  const [parts, setParts] = useState<Part[]>([{ from: -Infinity, herb: FIRST, zero: 0 }]);
  const [centre, setCentre] = useState(0);   // place nearest the front while turning
  const [front, setFront] = useState(0);     // place that is, or will be, at the front
  const [say, setSay] = useState("");
  const drum = useRotor(FIRST);
  const table = useRotor(0);
  const drumEl = useRef<HTMLUListElement>(null);
  const tableEl = useRef<HTMLDivElement>(null);
  const plateEl = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const [panel, reveal] = useReveal<HTMLDivElement>();
  const herbNow = useRef(FIRST);             // the same as `herb`, for timers and gestures
  const auto = useRef({ held: false, chosen: false, shown: 1, since: 0 });

  // ---- drawing: one transform per wheel, plus a little shade on faces that turn away
  useEffect(() => {
    const strips = [...drumEl.current!.querySelectorAll<HTMLElement>(".strip")];
    const shades = strips.map((s) => s.querySelector<HTMLElement>(".shade")!);
    let big = wide();
    drum.on((at) => {
      const step = big ? 360 / N : 360 / Math.ceil(N / 3);
      drumEl.current!.style.transform = big ? `rotateX(${at * step}deg)` : `rotateY(${-at * step}deg)`;
      shades.forEach((s, i) => {
        const c = Math.cos((((big ? i : Math.floor(i / 3)) - at) * step * Math.PI) / 180);
        if (c > -0.1) s.style.opacity = ((1 - Math.max(0, c)) * 0.62).toFixed(3);
      });
    });
    const fronts = [...tableEl.current!.querySelectorAll<HTMLElement>(".stand-front > .shade")];
    let mid = 0;
    // Once the turn is over every place belongs to the chosen name. The cards that change show only their backs.
    table.on((at) => {
      plateEl.current!.style.transform = tableEl.current!.style.transform = `rotateY(${at * (-360 / PLACES)}deg)`;
      fronts.forEach((s, i) => {
        const c = Math.cos(((i - at) * 2 * Math.PI) / PLACES);
        if (c > -0.1) s.style.opacity = ((1 - Math.max(0, c)) * 0.6).toFixed(3);
      });
      const m = Math.round(at);
      if (m !== mid) { mid = m; setCentre(m); }
    }, () => setParts(newest));
    const at = (i: number) => (big ? i : Math.floor(i / 3));
    drum.hold(at(FIRST));
    table.hold(0);
    const mq = window.matchMedia("(min-width: 1024px)");
    const swap = () => { big = mq.matches; drum.hold(at(herbNow.current)); };
    mq.addEventListener("change", swap);
    return () => mq.removeEventListener("change", swap);
  }, [drum, table]);

  const turnDrum = useCallback((i: number, time = 0.42) => {
    const big = wide(), n = big ? N : Math.ceil(N / 3), x = big ? i : Math.floor(i / 3);
    const t = drum.target;
    drum.to(x + Math.round((t - x) / n) * n, time);
  }, [drum]);

  /** New dishes join the table at the back and ride round to the front. */
  const choose = useCallback((i: number) => {
    if (i === herbNow.current) { turnDrum(i); return; }
    herbNow.current = i;
    const p = Math.ceil(table.at - 0.01);
    setHerb(i);
    setParts((q) => [...q.filter((x) => x.from < p + 3), { from: p + 3, herb: i, zero: p + 4 }]);
    setFront(p + 4);
    auto.current.shown = 1;
    auto.current.since = performance.now() + 700;
    turnDrum(i);
    table.to(p + 4, 0.5);
  }, [table, turnDrum]);

  const goTo = useCallback((k: number, time = 0.36) => { auto.current.since = performance.now(); setFront(k); table.to(k, time); }, [table]);
  const hand = (k: number) => { auto.current.held = true; setParts(newest); goTo(k); const d = dishAt(newest(parts), k); setSay(`${d.name}, ${idr(d.price)}`); };
  const pick = (i: number) => { auto.current.chosen = true; choose(i); reveal(); const h = herbs[i], d = dishById.get(h.dishes[0])!; setSay(`${h.name}: ${d.name}, ${idr(d.price)}`); };

  // ---- turning by itself
  useEffect(() => {
    const el = root.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false, greeted = el.getBoundingClientRect().top < window.innerHeight * 0.85;
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (!seen) { auto.current.held = false; return; }
      if (greeted) return;
      greeted = true;
      auto.current.since = performance.now() + 1500;
      // First sight: both wheels are still coming round.
      drum.hold(drum.target - (wide() ? 14 : 5)); turnDrum(herbNow.current, 0.75);
      table.hold(table.target - PLACES); table.to(table.target + PLACES, 0.75);
    }, { threshold: 0.3 });
    io.observe(el);
    const t = setInterval(() => {
      const a = auto.current;
      if (!seen || document.hidden || a.held || performance.now() - a.since < 2800 || document.querySelector("dialog[open]")) return;
      if (el.querySelector(".drum:hover, [data-front]:hover, :focus-visible")) return;
      const h = herbNow.current;
      if (!a.chosen && a.shown >= Math.min(4, herbs[h].dishes.length)) { choose((h + 1) % N); return; }
      a.shown++;
      goTo(Math.round(table.target) + 1, 0.46);
    }, 400);
    return () => { clearInterval(t); io.disconnect(); };
  }, [choose, drum, goTo, table, turnDrum]);

  const dish = dishAt(parts, front);
  const btn = "grid size-12 place-items-center bg-teal-900 text-white transition-colors hover:bg-teal-700";

  return (
    <section ref={root} id="ingredients" tabIndex={-1} aria-labelledby="herb-h" className="board on-light lg:grid-cols-[1fr_1.55fr]">
      <div className="tile pad flex flex-col gap-3 bg-lime">
        <h2 id="herb-h" className="h2" data-lines>Look up dinner by ingredient</h2>
        <div
          className="drum"
          onPointerDown={(e) => dragTurn(e, drum, {
            axis: () => (wide() ? "y" : "x"),
            px: () => (wide() ? drumEl.current!.querySelector<HTMLElement>(".strip")!.offsetHeight : 138),
            drop: (at) => { if (wide()) pick(mod(Math.round(at), N)); else drum.to(Math.round(at), 0.3); },
          })}
        >
          <div className="drum-tilt">
            <ul ref={drumEl} className="drum-rotor" style={{ transform: `rotateX(${FIRST * (360 / N)}deg)` }}>
              {herbs.map((h, i) => (
                <li key={h.name} className="strip" style={{ "--i": i, "--col": Math.floor(i / 3), "--row": i % 3 } as React.CSSProperties}>
                  <button type="button" onClick={() => pick(i)} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) turnDrum(i, 0.22); }} aria-pressed={herb === i} data-on={herb === i} className="weighty">{h.name}</button>
                  <span className="shade" aria-hidden="true" />
                </li>
              ))}
              <li className="drum-cap" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <Leaf key={i} style={{ "--i": i } as React.CSSProperties} />)}</li>
            </ul>
          </div>
        </div>
      </div>

      <div ref={panel} className="tile pad flex flex-col gap-4 bg-aqua">
        <div
          className="table"
          onPointerDown={(e) => dragTurn(e, table, {
            axis: () => "x",
            px: () => tableEl.current!.querySelector<HTMLElement>(".stand")!.offsetWidth,
            start: () => { auto.current.held = true; setParts(newest); },
            drop: (at) => hand(Math.round(at)),
          })}
        >
          {/* The table is its own layer under the cards: surfaces that touch in one 3D space get cut by the browser. */}
          <div className="table-tilt" aria-hidden="true">
            <div className="plate rim" />
            <div ref={plateEl} className="table-rotor"><div className="plate" /></div>
          </div>
          <div className="table-tilt">
            <div ref={tableEl} className="table-rotor">
              {BACKS.map((bg, i) => {
                const k = centre - 3 + mod(i - (centre - 3), PLACES);
                const d = dishAt(parts, k);
                const on = k === front;
                return (
                  <div key={i} className="stand" style={{ "--i": i } as React.CSSProperties} data-front={on || undefined} aria-hidden={!on} onClick={() => { if (!on) hand(k); }}>
                    <div className="stand-front">
                      <div className="relative min-h-0 flex-1"><Img name={dishImg(d)} alt={on ? d.name : ""} sizes="350px" draggable={false} className={FILL} /></div>
                      <div className="flex h-[100px] flex-col justify-center px-3 leading-tight sm:px-4">
                        <h3 className="text-[17px] font-[650] leading-[1.2] tracking-[-0.01em] lg:text-[18px] min-[1600px]:text-[21px]">{d.name}</h3>
                        <p className="mt-1">{idr(d.price)}</p>
                      </div>
                      <span className="shade" />
                    </div>
                    <div className="stand-back cloth" style={{ background: bg, color: light(bg) ? "#004743" : "#A5CD39" }}><Leaf /></div>
                    <span className="stand-side l" /><span className="stand-side r" /><span className="stand-top" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between gap-x-5 gap-y-3 max-sm:flex-col-reverse max-sm:items-stretch">
          <p key={`${herb}-${dish.id}`} className="dish-text h-[5.4em] max-w-[68ch] text-[16px] leading-[1.35] max-sm:line-clamp-6 max-sm:h-[8.1em] sm:content-center">{dish.desc}</p>
          <div className="flex shrink-0 justify-center gap-[var(--joint)]">
            <button type="button" onClick={() => hand(Math.round(table.target) - 1)} aria-label="Previous dish" className={btn}><Back /></button>
            <button type="button" onClick={() => hand(Math.round(table.target) + 1)} aria-label="Next dish" className={btn}><Arrow /></button>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">{say}</p>
      </div>
    </section>
  );
}
