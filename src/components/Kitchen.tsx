/* eslint-disable @next/next/no-img-element -- small ready-made badge */
import { kitchen } from "@/lib/content";
import { Bowl } from "./Bowl";
import { LoopVideo } from "./LoopVideo";

const tone = ["bg-lime", "bg-aqua", "bg-lime-200", "bg-aqua-200"];

/** Where the food comes from: the kitchen film, one sentence, four facts. */
export function Kitchen() {
  return (
    <section id="kitchen" tabIndex={-1} aria-labelledby="kitchen-h" className="board lg:grid-cols-[1.7fr_1fr] lg:!grid-rows-[minmax(0,1fr)_auto]">
      <div className="tile aspect-video bg-teal-900 lg:aspect-auto">
        <div data-open-as="circle" className="absolute inset-0"><LoopVideo src="/video/film.mp4" poster="/video/film.webp" className="h-full w-full object-cover" /></div>
      </div>
      <div className="tile pad flex flex-col justify-between gap-4 bg-teal-900 text-white">
        <h2 id="kitchen-h" data-fill style={{ textWrap: "wrap" }} className="text-[clamp(1.9rem,min(3.5vw,5svh),4.6rem)] font-light leading-[1.16] tracking-[-0.015em]">From Bali’s central mountains to your table within 24&nbsp;hours</h2>
        <div className="flex min-h-[230px] flex-1 lg:min-h-0 items-end gap-4">
          <img src="/brand/tripadvisor-2026.webp" alt="Tripadvisor Travellers’ Choice, Best of the Best 2026" width={280} height={251} loading="lazy" className="h-auto w-[132px] shrink-0" />
          <Bowl />
        </div>
      </div>
      <ul data-enter="unroll" className="grid gap-[var(--joint)] text-ink sm:grid-cols-2 lg:col-span-2 lg:grid-cols-4">
        {kitchen.map((k, i) => (
          <li key={k.name} data-item className={`px-[var(--pad)] py-5 ${tone[i]}`}><h3 className="h3">{k.name}</h3><p className="mt-1 leading-snug">{k.text}</p></li>
        ))}
      </ul>
    </section>
  );
}
