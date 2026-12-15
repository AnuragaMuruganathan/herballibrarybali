import { Celebrations } from "@/components/Celebrations";
import { Contact } from "@/components/Contact";
import { Events } from "@/components/Events";
import { Experiences } from "@/components/Experiences";
import { HerbIndex } from "@/components/HerbIndex";
import { Kitchen } from "@/components/Kitchen";
import { MenuBoard } from "@/components/MenuBoard";
import { Offers } from "@/components/Offers";
import { ReserveButton } from "@/components/Reserve";
import { Shelf } from "@/components/Shelf";
import { at } from "@/lib/site";

export default function Home() {
  return (
    <>
      <section id="top" tabIndex={-1} className="relative flex h-[calc(100svh-var(--header-h))] min-h-[660px] flex-col overflow-clip bg-teal-900 min-[900px]:min-h-[560px] text-white outline-none">
        <div className="grid items-end gap-x-12 gap-y-4 px-[var(--pad)] pb-[clamp(32px,4.6svh,56px)] pt-4 min-[900px]:grid-cols-[1.3fr_1fr] min-[900px]:pt-5">
          <h1 className="h1">Plant-based, <span className="whitespace-nowrap">all-day</span> dining in&nbsp;Ubud</h1>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
            <p className="max-w-[30ch]">Fresh herbs from local farms, with sustainable fish and chicken.</p>
            <div className="flex flex-wrap gap-[var(--joint)]">
              <ReserveButton>Book a table</ReserveButton>
              <a href={at("menu")} className="btn btn-line">See the menu</a>
            </div>
          </div>
        </div>
        <Shelf />
      </section>
      <MenuBoard />
      <HerbIndex />
      <Kitchen />
      <Events />
      <Offers />
      <Experiences />
      <Celebrations />
      <Contact />
    </>
  );
}
