"use client";
import { useEffect, useRef, useState } from "react";
import { books, categories, fromPrice } from "@/lib/menu";
import { at, idr } from "@/lib/site";
import { Arrow } from "./Icons";
import { FILL, Img } from "./Img";
import { Leaf } from "./Logo";
import { openChapter } from "./chapter";
import { useAuto } from "./useAuto";
import { useScene } from "@/three/useScene";

const FIRST = "rice-noodles";

/**
 * The menu as a shelf. Each chapter is a book: pull one out to see its cover.
 * The HTML below is complete on its own; three/shelf.ts then draws real books behind the same buttons.
 */
export function Shelf() {
  const [open, setOpen] = useState(FIRST);
  const strip = useRef<HTMLUListElement>(null);
  const moved = useRef(false);
  const [near, setNear] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [root, stop] = useAuto<HTMLDivElement>(categories.length, () => {
    if (window.innerWidth < 900) return;
    setNear(true);
    setOpen((o) => categories[(categories.findIndex((c) => c.slug === o) + 1) % categories.length].slug);
  }, 3600);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scene, solid] = useScene(root, async (fail) => {
    const [{ mountShelf }] = await Promise.all([import("@/three/shelf"), document.fonts.ready]);
    const made = root.current && strip.current && canvas.current ? mountShelf(root.current, strip.current, canvas.current, fail) : null;
    await made?.prepare();
    return made;
  });
  useEffect(() => { if (solid) scene.current?.begin(); }, [solid, scene]);
  useEffect(() => { scene.current?.update(); }, [open, scene]);
  const pull = (slug: string) => { stop(); setOpen(slug); };

  // On a narrow screen, keep the open book in view.
  useEffect(() => {
    const row = strip.current;
    const book = row?.querySelector<HTMLElement>('[data-open="true"]');
    if (!row || !book || window.innerWidth >= 900) return;
    const calm = moved.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    moved.current = true;
    row.scrollTo({ left: book.offsetLeft - 5, behavior: calm ? "smooth" : "instant" });
  }, [open]);

  const hover = (slug: string, i: number) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || window.innerWidth < 900) return;
    clearTimeout(timer.current);
    scene.current?.lean(i);
    timer.current = setTimeout(() => pull(slug), 160);
  };

  return (
    <div ref={root} onPointerEnter={() => setNear(true)} onFocus={() => setNear(true)} data-solid={solid || undefined} className="shelf-wall relative flex min-h-0 flex-1 flex-col">
      <canvas ref={canvas} data-webgl aria-hidden="true" className="shelf-canvas" />
      <ul ref={strip} data-fallback className="shelf relative min-h-0 flex-1 px-[var(--joint)]" aria-label="Menu chapters">
        {categories.map((c, i) => {
          const b = books[c.slug];
          const on = open === c.slug;
          return (
            <li
              key={c.slug}
              className="book"
              data-open={on}
              onPointerEnter={hover(c.slug, i)}
              onPointerLeave={() => { clearTimeout(timer.current); scene.current?.lean(-1); }}
              style={{ "--bg": b.bg, "--fg": b.fg, "--bh": `${b.h}%`, "--i": Math.abs(i - 6) } as React.CSSProperties}
            >
              <button type="button" className="book-spine cloth" aria-expanded={on} aria-controls={`book-${c.slug}`} onClick={() => pull(c.slug)}>
                <Leaf className="relative h-7 w-auto" />
                <span className="book-title relative">{c.short}</span>
              </button>
              <div id={`book-${c.slug}`} className="book-cover @container">
                <div className="flex h-full flex-col">
                  <div className="book-photo relative min-h-[200px] flex-1 overflow-clip">
                    {(on || near) && <Img name={b.cover} alt={b.alt} sizes="95vh" eager={c.slug === FIRST} className={FILL} />}
                  </div>
                  <div className="book-cap flex items-center justify-between gap-2 px-3 py-3 lg:gap-4 lg:px-5">
                    <p className="min-w-0 text-[16px] leading-[1.22] lg:text-[17px]">
                      <strong className="block text-[17px] font-bold lg:text-[18px]"><span className="@max-[230px]:hidden">{c.title}</span><span className="hidden @max-[230px]:inline">{c.short}</span></strong>
                      From {idr(fromPrice(c))}
                    </p>
                    <a href={at("menu")} onClick={() => { stop(); openChapter(c.slug); }} aria-label={`See ${c.short} on the menu`} className="grid size-12 shrink-0 place-items-center rounded-[4px] bg-teal-950 text-white transition-transform hover:translate-x-1"><Arrow className="size-6" /></a>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <div aria-hidden="true" className="shelf-board" />
    </div>
  );
}
