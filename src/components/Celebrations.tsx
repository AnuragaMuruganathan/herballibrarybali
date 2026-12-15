"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { groupMenus, venues } from "@/lib/content";
import { whatsapp } from "@/lib/site";
import { FILL, Img } from "./Img";

const ext = { target: "_blank", rel: "noopener noreferrer" };
const ease = [0.22, 1, 0.36, 1] as const;

/** Two venues in a checkerboard of photo and cloth, with the group menus beside them. */
export function Celebrations() {
  const [id, setId] = useState("a");
  const chosen = groupMenus.find((m) => m.id === id)!;

  return (
    <section id="celebrations" tabIndex={-1} aria-labelledby="cel-h" data-enter="turn" className="board on-light lg:grid-cols-[1fr_1fr_1.1fr]">
      <div data-item className="tile flex flex-col bg-teal-900 text-white lg:order-3">
        <div className="pad !pb-4 lg:[@media(max-height:800px)]:!pt-5 lg:[@media(max-height:800px)]:!pb-3">
          <h2 id="cel-h" className="h2">Celebrate at one long table</h2>
          <p className="mt-2">Course menus, a buffet, live music or Balinese dance.</p>
        </div>
        <ul className="flex min-h-0 flex-1 flex-col">
          {groupMenus.map((m) => {
            const on = m.id === id;
            return (
              <li key={m.id} className={`flex flex-col justify-center border-t border-white/20 transition-[background-color,flex-grow] duration-300 ${on ? "grow-[2] bg-teal-800" : "grow"}`}>
                <button type="button" aria-expanded={on} onClick={() => setId(m.id)} className="flex min-h-[52px] w-full items-center justify-between gap-x-2 px-[var(--pad)] max-sm:flex-wrap max-sm:py-2 lg:max-xl:px-[18px] lg:[@media(max-height:800px)]:min-h-11 text-left hover:text-lime"><span data-on={on} className="weighty text-[17px] sm:text-[19px] lg:max-xl:text-[17px] xl:text-[clamp(19px,1.5vw,23px)]">{m.name}</span><span className="shrink-0 font-semibold">{m.price}</span></button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div className="overflow-clip" initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.35, ease }}>
                      <p className="px-[var(--pad)] pb-4 leading-snug lg:max-xl:px-[18px] lg:[@media(max-height:800px)]:pb-3">{m.courses}.</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
        <div className="pad border-t border-white/20 lg:[@media(max-height:800px)]:!py-4">
          <a className="btn btn-lime w-full" {...ext} href={whatsapp(`Hello Herb Library, I am planning a celebration and I am interested in the ${chosen.name} (${chosen.price}). Could you help?`)}>Plan it on WhatsApp</a>
        </div>
      </div>

      {venues.map((v, n) => (
        <article key={v.id} data-item className={`tile flex flex-col ${n ? "bg-aqua lg:flex-col-reverse" : "bg-lime"}`}>
          <div className="relative aspect-[4/2.8] overflow-clip lg:aspect-auto lg:min-h-0 lg:flex-1"><div data-drift className="drift"><Img name={v.img} alt={v.alt} sizes="(max-width: 1023px) 130vw, max(33vw, 145vh)" className={FILL} /></div></div>
          <div className="pad">
            <h3 className="h2">{v.name}</h3>
            <p className="mt-2 text-[19px] font-bold">Up to {v.guests} guests</p>
            <p>{v.text}</p>
            <a className="link mt-2" href={v.pdf} target="_blank">Menus and prices<span className="sr-only"> for {v.name} (PDF)</span></a>
          </div>
        </article>
      ))}
    </section>
  );
}
