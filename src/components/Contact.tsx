"use client";
import { site } from "@/lib/site";
import { FILL, Img } from "./Img";
import { ReserveForm } from "./Reserve";
import { useBaliNow } from "./useBaliNow";

/** Says whether the restaurant is open right now, in Ubud time. */
function OpenNow() {
  const now = useBaliNow();
  const open = now ? now.hour >= 7 && now.hour < 23 : null;
  return <>{open === null ? `Open daily, ${site.hours}` : open ? "Open now, until 11 PM" : "Closed now, opens at 7 AM"}</>;
}

/** Last section. On desktop it shares one screen with the footer. */
export function Contact() {
  const a = "inline-flex min-h-11 items-center font-semibold underline underline-offset-4";
  return (
    <section id="contact" tabIndex={-1} aria-labelledby="contact-h" className="board last text-white lg:grid-cols-[1fr_1.25fr]">
      <div className="tile aspect-[4/2.6] bg-teal-900 lg:aspect-auto"><div data-open-as="up" className="absolute inset-0"><div data-drift className="drift"><Img name="terrace" alt="Herb Library terrace with red parasols in front of the joglo roof" sizes="(max-width: 1023px) 120vw, max(45vw, 140vh)" className={FILL} /></div></div></div>
      <div id="reserve" className="tile pad flex flex-col justify-between gap-4 bg-teal-800">
        <h2 id="contact-h" className="text-[clamp(2.1rem,5vw,6rem)] font-light leading-[1.1] tracking-[-0.02em]" data-lines>Your table on Jl. Jembawan</h2>
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-x-6">
            <p className="flex min-h-11 items-center"><OpenNow /></p>
            <a href={site.maps} target="_blank" rel="noopener noreferrer" className={a}>Get directions</a>
            <a href={site.phoneHref} className={a}>{site.phone}</a>
          </div>
          <ReserveForm bar />
        </div>
      </div>
    </section>
  );
}
