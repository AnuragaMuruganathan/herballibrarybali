"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { books, categories, dishImg } from "@/lib/menu";
import { idr } from "@/lib/site";
import { Arrow, Back } from "./Icons";
import { FILL, Img } from "./Img";
import { openChapter, useChapter } from "./chapter";

/** Chapters on the left, dish cards on the right. A card turns over to show what is in the dish. */
export function MenuBoard() {
  const slug = useChapter();
  const chapter = categories.find((c) => c.slug === slug)!;
  const [turned, setTurned] = useState<string | null>(null);
  const strip = useRef<HTMLUListElement>(null);
  const tabs = useRef<HTMLUListElement>(null);
  const first = useRef(true);
  const [more, setMore] = useState(true);

  // A new chapter starts at its first card, and the cards flip in one after another.
  useGSAP(() => {
    if (first.current) { first.current = false; return; }
    strip.current?.scrollTo({ left: 0 });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(".dishes > li", { rotationY: 78, opacity: 0, transformOrigin: "0% 50%", transformPerspective: 1100, duration: 0.5, stagger: { each: 0.035, amount: 0.3 }, ease: "power3.out", clearProps: "transform,opacity" });
  }, { dependencies: [slug], revertOnUpdate: true });

  // Arrows only make sense when a chapter is wider than the window.
  useEffect(() => {
    const el = strip.current!;
    const ro = new ResizeObserver(() => setMore(el.scrollWidth > el.clientWidth + 8));
    ro.observe(el);
    return () => ro.disconnect();
  }, [slug]);

  // A link such as /?chapter=soups#menu opens that chapter.
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get("chapter");
    if (want && categories.some((c) => c.slug === want)) openChapter(want);
  }, []);

  useEffect(() => {
    const row = tabs.current;
    const on = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && on) row.scrollLeft += on.getBoundingClientRect().left - row.getBoundingClientRect().left - 18;
  }, [slug]);

  const go = (d: 1 | -1) => {
    const el = strip.current!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const end = el.scrollWidth - el.clientWidth - 4;
    const left = d > 0 && el.scrollLeft >= end ? 0 : d < 0 && el.scrollLeft <= 4 ? el.scrollWidth : el.scrollLeft + d * (el.clientWidth + 5);
    el.scrollTo({ left, behavior: calm ? "instant" : "smooth" });
  };

  const n = chapter.dishes.length;
  return (
    <section id="menu" tabIndex={-1} aria-labelledby="menu-h" className="board on-light lg:grid-cols-[250px_minmax(0,1fr)] lg:!grid-rows-[auto_minmax(0,1fr)]">
      <div className="tile flex items-center justify-between gap-5 pb-4 lg:col-span-2">
        <h2 id="menu-h" className="h2" data-lines>Pull out a chapter, turn over a dish</h2>
        <div className={`flex gap-[var(--joint)] max-sm:hidden ${more ? "" : "invisible"}`}>
          <button type="button" onClick={() => go(-1)} aria-label="Previous dishes" className="grid size-12 place-items-center bg-teal-900 text-white transition-colors hover:bg-teal-700"><Back /></button>
          <button type="button" onClick={() => go(1)} aria-label="More dishes" className="grid size-12 place-items-center bg-teal-900 text-white transition-colors hover:bg-teal-700"><Arrow /></button>
        </div>
      </div>

      <ul ref={tabs} data-enter="slide" aria-label="Menu chapters" className="flex gap-[var(--joint)] max-lg:-mr-[var(--pad)] max-lg:overflow-x-auto max-lg:[scrollbar-width:none] lg:min-h-0 lg:flex-col lg:overflow-clip">
        {categories.map((c) => {
          const b = books[c.slug];
          const on = c.slug === slug;
          return (
            <li key={c.slug} data-item className="shrink-0 lg:min-h-0 lg:flex-1">
              <button type="button" aria-pressed={on} onClick={() => { setTurned(null); openChapter(c.slug); }} style={{ background: b.bg === "#EAF4F0" ? "var(--color-paper)" : b.bg, color: b.fg }} className="cloth group relative flex h-full min-h-12 w-full items-center gap-3 overflow-clip whitespace-nowrap px-5 text-left lg:min-h-0">
                <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-2 origin-left bg-current transition-transform duration-300 ease-pull ${on ? "" : "scale-x-0 group-hover:scale-x-50"}`} />
                <span data-on={on} className="weighty spine relative text-[18px]">{c.short}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <ul ref={strip} key={slug} aria-label={chapter.title} data-odd={n % 2 === 1} data-few={n <= 3} className="dishes tile max-lg:-mr-[var(--pad)]">
        {chapter.dishes.map((d) => (
          <li key={d.id}>
            <button type="button" className="flip" aria-expanded={turned === d.id} onClick={() => setTurned(turned === d.id ? null : d.id)}>
              <span className="flip-in">
                <span className="flip-face bg-paper">
                  <span className="relative block min-h-0 flex-1 overflow-clip bg-mist"><Img name={dishImg(d)} alt="" className={FILL} /></span>
                  <span className="block px-4 py-3 leading-snug"><strong className="block font-bold">{d.name}</strong>{idr(d.price)}</span>
                </span>
                <span className="flip-face flip-back justify-between bg-teal-900 p-4 text-white lg:p-5">
                  <span className="block text-[16px] leading-[1.32]">{d.desc}</span>
                  {d.desc.length < 130 && <span aria-hidden="true" className="block font-bold leading-snug text-lime">{d.name}</span>}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
