/* eslint-disable @next/next/no-img-element -- small ready-made logo */
import { at, nav, site } from "@/lib/site";
import { Logo } from "./Logo";

const ext = { target: "_blank", rel: "noopener noreferrer" };

export function Footer() {
  const a = "inline-flex min-h-11 items-center text-nav hover:text-lime lg:min-h-[32px]";
  return (
    <footer className="site-footer bg-teal-950 text-white">
      <div className="grid h-full gap-x-10 gap-y-6 px-[var(--pad)] py-7 sm:grid-cols-2 lg:flex lg:items-start lg:justify-between lg:gap-x-6 lg:py-6">
        <div className="lg:flex lg:h-full lg:flex-col">
          <a href={at("top")} aria-label="Herb Library, back to the top" className="inline-flex min-h-11 items-center self-start"><Logo className="h-[46px] w-auto" /></a>
          <a href={site.jeevawasa} {...ext} className="mt-3 flex items-center gap-3 text-nav hover:text-lime">
            A member of <img src="/brand/jeevawasa.webp" alt="Jeevawasa" width={77} height={48} loading="lazy" />
          </a>
          <p className="mt-auto pt-2 text-[16px]">© Herb Library</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-8 lg:grid-flow-col lg:grid-cols-none lg:grid-rows-4">
            {nav.map((n) => <li key={n.id}><a className={a} href={`/#${n.id}`}>{n.label}</a></li>)}
          </ul>
        </nav>
        <address className="flex flex-col items-start not-italic">
          <a className={a} href={site.maps} {...ext}>Jl. Jembawan, Ubud, Bali 80571</a>
          <span className={`${a} hover:!text-white`}>Open daily, {site.hours}</span>
          <a className={a} href={site.phoneHref}>{site.phone}</a>
          <a className={`${a} max-lg:break-all`} href={`mailto:${site.email}`}>{site.email}</a>
        </address>
        <ul className="flex flex-wrap gap-x-7 lg:flex-col">
          <li><a className={a} href={site.instagram} {...ext}>Instagram</a></li>
          <li><a className={a} href={site.facebook} {...ext}>Facebook</a></li>
          <li><a className={a} href={`https://wa.me/${site.whatsapp}`} {...ext}>WhatsApp</a></li>
        </ul>
      </div>
    </footer>
  );
}
