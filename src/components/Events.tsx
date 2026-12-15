"use client";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { nights, week } from "@/lib/content";
import { LoopVideo } from "./LoopVideo";
import { ReserveButton } from "./Reserve";
import { useBaliNow } from "./useBaliNow";
import { useReveal } from "./useReveal";

/** The evening programme. Opens on today's event, in Bali time. The film changes like a stage curtain. */
export function Events() {
  const now = useBaliNow();
  const calm = useReducedMotion();
  const [pick, setPick] = useState<number | null>(null);
  const [panel, reveal] = useReveal<HTMLDivElement>();
  const day = pick ?? now?.day ?? 5;
  const row = week.find((w) => w.d === day)!;
  const night = nights[row.event];
  const date = now ? new Date(Date.parse(now.iso) + ((day - now.day + 7) % 7) * 864e5).toISOString().slice(0, 10) : undefined;

  return (
    <section id="events" tabIndex={-1} aria-labelledby="events-h" className="board text-white lg:grid-cols-[minmax(340px,1fr)_2.4fr]">
      <div className="tile flex flex-col gap-[var(--joint)]">
        <h2 id="events-h" className="h2 bg-teal-800 px-[var(--pad)] py-5" data-lines>Something live every night</h2>
        <ul data-enter="slide" className="flex min-h-0 flex-1 flex-col gap-[var(--joint)]">
          {week.map((w) => {
            const on = w.d === day;
            return (
              <li key={w.d} data-item className="relative min-h-0 flex-1 bg-teal-900">
                {on && <motion.span layoutId="week-mark" aria-hidden="true" className="absolute inset-0 bg-lime" transition={{ type: "spring", stiffness: 420, damping: 38 }} />}
                <button type="button" onClick={() => { setPick(w.d); reveal(); }} aria-pressed={on} className={`relative flex h-full min-h-[50px] w-full items-center justify-between gap-3 px-[var(--pad)] text-left transition-colors ${on ? "font-semibold text-ink" : "hover:text-lime"}`}>
                  <span>{w.d === now?.day ? "Today" : w.name}</span>
                  <span className="text-right">{nights[w.event].name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div ref={panel} className="tile grid grid-rows-[auto_auto] gap-[var(--joint)] lg:grid-rows-[minmax(0,1fr)_auto]">
        <div className="relative aspect-video overflow-clip bg-teal-900 lg:aspect-auto">
          <AnimatePresence initial={false}>
            <motion.div key={night.id} className="absolute inset-0" initial={calm ? { opacity: 0 } : { clipPath: "inset(0% 50% 0% 50%)" }} animate={calm ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }} exit={{ opacity: 0, transition: { duration: 0.1, delay: 0.6 } }} transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}>
              <LoopVideo src={`/video/${night.id}.mp4`} poster={`/video/${night.id}.webp`} className="h-full w-full object-cover" />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 bg-teal-800 px-[var(--pad)] py-5">
          <div>
            <h3 className="h3">{night.name}, from {night.time}</h3>
            <p>{night.text}</p>
          </div>
          <ReserveButton occasion={`${night.name}, ${row.name}`} date={date} time={night.time}>Book {row.name}</ReserveButton>
        </div>
      </div>
    </section>
  );
}
