"use client";
import { dinners, regulars } from "@/lib/content";
import { Arrow } from "./Icons";
import { FILL, Img } from "./Img";
import { ReserveButton } from "./Reserve";
import { useBaliNow } from "./useBaliNow";

const tone = ["bg-lime", "bg-aqua", "bg-lime-200", "bg-aqua-200"];

/** Dated dinners hang as tickets and leave the page the day after. The daily offers then take the full width. */
export function Offers() {
  const now = useBaliNow();
  const list = now ? dinners.filter((o) => o.iso >= now.iso) : dinners;
  const cols = ["lg:grid-cols-1", "lg:grid-cols-[1.25fr_1fr]", "lg:grid-cols-[1.15fr_1fr_1fr]"][list.length];

  return (
    <section id="offers" tabIndex={-1} aria-labelledby="offers-h" className={`board on-light ${cols}`}>
      <div className="tile flex flex-col gap-[var(--joint)]">
        <h2 id="offers-h" className="h2 pb-5" data-lines>{list.length ? "Festive dinners, daily offers" : "On offer every week"}</h2>
        <ul data-enter="swing" className={`grid min-h-0 flex-1 gap-[var(--joint)] ${list.length ? "lg:grid-rows-4" : "sm:grid-cols-2 lg:grid-rows-2"}`}>
          {regulars.map((o, i) => (
            <li key={o.id} data-item className="min-h-0">
              <ReserveButton occasion={o.name} className={`group relative flex h-full min-h-[118px] w-full overflow-clip lg:min-h-0 ${tone[i]}`}>
                <span className="relative block w-[34%] shrink-0 max-[380px]:w-[27%] overflow-clip"><Img name={o.img} alt="" className={`${FILL} transition-transform duration-500 ease-pull group-hover:scale-[1.04]`} /></span>
                <span className="flex flex-1 items-center justify-between gap-3 px-5 py-3 max-[380px]:gap-1.5 max-[380px]:px-3.5">
                  <span className="leading-snug"><strong className="h3 block">{o.name}</strong>{o.when}<span className="block font-semibold">{o.price}</span></span>
                  <Arrow className="size-6 shrink-0 transition-transform duration-300 ease-pull group-hover:translate-x-1" />
                </span>
              </ReserveButton>
            </li>
          ))}
        </ul>
      </div>
      {list.map((o) => (
        <article key={o.id} data-enter="swing" className="tile">
          <div data-item className="flex h-full flex-col">
            <div className="relative aspect-[4/2.6] overflow-clip bg-teal-900 lg:aspect-auto lg:max-h-[600px] lg:min-h-0 lg:shrink lg:grow-[1000] lg:basis-0"><Img name={o.img} alt={o.alt} sizes="800px" className={FILL} /></div>
            <div className="flex grow flex-col justify-center bg-paper px-[var(--pad)] py-5">
              <h3 className="h3">{o.name}</h3>
              <p className="mt-1 leading-snug">{o.text}</p>
              <p className="mt-1 font-semibold">{o.price}</p>
            </div>
            <div className="ticket-stub flex items-center justify-between gap-4 bg-teal-900 px-[var(--pad)] py-5 text-white max-[380px]:gap-2 lg:max-xl:gap-2 lg:max-xl:px-4">
              <p className="flex items-center gap-3 leading-tight max-[380px]:gap-2 lg:max-xl:gap-2">
                <span className="text-[clamp(44px,4.4vw,64px)] font-extrabold leading-none text-lime">{o.day}</span>
                <span className="whitespace-nowrap">{o.month}<span className="block">from 7 PM</span></span>
              </p>
              <ReserveButton occasion={`${o.name}, ${o.day} ${o.month}`} date={o.iso} className="btn btn-lime max-[380px]:px-4 lg:max-xl:px-4">Book<span className="sr-only"> {o.name}</span></ReserveButton>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
