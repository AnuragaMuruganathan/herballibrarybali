"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { experiences } from "@/lib/content";
import { FILL, Img } from "./Img";
import { ReserveButton } from "./Reserve";
import { useAuto } from "./useAuto";

const SLATS = 8;
const ease = [0.22, 1, 0.36, 1] as const;
const SIZES = "(max-width: 1023px) 135vw, max(66vw, 160vh)";

/** Four experiences on one photo stage. The new picture closes over the old one in eight slats. */
export function Experiences() {
  const [[i, prev], setI] = useState([0, 0]);
  const [root, stop] = useAuto<HTMLElement>(experiences.length, () => setI(([n]) => [(n + 1) % experiences.length, n]), 4800);
  const pick = (n: number) => { stop(); setI(([o]) => (o === n ? [o, o] : [n, o])); };
  const x = experiences[i];
  const old = experiences[prev];

  return (
    <section ref={root} id="experiences" tabIndex={-1} aria-labelledby="exp-h" className="board on-light lg:grid-cols-[2fr_minmax(360px,1fr)]">
      <div className="tile stage aspect-[4/3] bg-teal-900 max-lg:order-2 lg:aspect-auto">
        <Img name={old.img} alt="" sizes={SIZES} className={FILL} />
        {Array.from({ length: SLATS }, (_, k) => (
          <div key={k} className="slat" style={{ left: `${(100 / SLATS) * k}%`, width: `calc(${100 / SLATS}% + 1px)` }}>
            <motion.div key={x.id} initial={prev === i ? false : { rotateY: -92, originX: 0 }} animate={{ rotateY: 0, originX: 0 }} transition={{ duration: 0.55, delay: k * 0.05, ease }}>
              <Img name={x.img} alt={k ? "" : x.alt} sizes={SIZES} style={{ left: `calc(${(-100 / SLATS) * k}cqw)` }} />
            </motion.div>
          </div>
        ))}
      </div>

      <div className="tile flex flex-col gap-[var(--joint)] max-lg:contents">
        <h2 id="exp-h" className="h2 bg-teal-900 px-[var(--pad)] py-5 text-white max-lg:order-1" data-lines>Stay longer than lunch</h2>
        <ul data-enter="turn" className="flex min-h-0 flex-1 flex-col gap-[var(--joint)] max-lg:order-3">
          {experiences.map((e, n) => {
            const on = n === i;
            return (
              <li key={e.id} data-item className={`flex flex-col justify-center transition-[background-color,flex-grow] duration-500 ease-pull lg:min-h-0 ${on ? "bg-lime lg:grow-[3.4]" : "bg-paper lg:grow"}`}>
                <button type="button" aria-expanded={on} onClick={() => pick(n)} className="flex min-h-[60px] w-full items-center px-[var(--pad)] text-left"><span data-on={on} className="weighty text-[clamp(20px,1.7vw,26px)] leading-tight">{e.name}</span></button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div className="overflow-clip" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease }}>
                      <div className="px-[var(--pad)] pb-5">
                        <p className="leading-snug">{e.text}</p>
                        <p className="mt-2 font-semibold">{e.price}</p>
                        <ReserveButton occasion={e.name} className="btn btn-teal mt-4">Book the {e.name.split(" ").slice(-1)[0]}</ReserveButton>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
