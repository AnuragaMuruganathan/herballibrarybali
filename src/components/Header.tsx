"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { at, nav, site } from "@/lib/site";
import { Logo } from "./Logo";
import { Burger, Close } from "./Icons";
import { ReserveButton } from "./Reserve";

/** Follows the section under the middle of the window. */
function useSection() {
  const [id, setId] = useState("");
  useEffect(() => {
    const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) setId(e.target.id); }), { rootMargin: "-50% 0px -49% 0px" });
    document.querySelectorAll("section[id]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  return id;
}

export function Header() {
  const menu = useRef<HTMLDialogElement>(null);
  const here = useSection();

  return (
    <header className="sticky top-0 z-30 bg-teal-900 text-white">
      <div className="flex h-[var(--header-h)] items-center justify-between gap-3 px-[var(--pad)]">
        <a href={at("top")} aria-label="Herb Library, back to the top" className="flex min-h-11 shrink-0 items-center"><Logo className="h-[38px] w-auto max-[359px]:h-[30px] sm:h-[44px]" /></a>
        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-5 min-[1400px]:gap-7">
            {nav.map((n) => (
              <li key={n.id} className="relative">
                <a href={`/#${n.id}`} aria-current={here === n.id ? "true" : undefined} className={`flex min-h-11 items-center text-nav transition-colors ${here === n.id ? "text-lime" : "hover:text-lime"}`}>{n.label}</a>
                {here === n.id && <motion.span layoutId="nav-mark" aria-hidden="true" className="absolute inset-x-0 bottom-1 h-[3px] bg-lime" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <ReserveButton className="btn btn-lime !min-h-11 !px-4">
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">Book a table</span>
          </ReserveButton>
          <button type="button" aria-label="Open menu" onClick={() => menu.current?.showModal()} className="grid size-11 place-items-center rounded xl:hidden"><Burger /></button>
        </div>
      </div>

      <dialog ref={menu} aria-label="Site menu" className="pop m-0 h-[100svh] max-h-none w-full max-w-none overscroll-contain bg-teal-900 p-0 text-white xl:hidden">
        <div className="flex min-h-full flex-col">
          <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between px-[var(--pad)]">
            <Logo className="h-[38px] w-auto sm:h-[44px]" />
            <button type="button" aria-label="Close menu" onClick={() => menu.current?.close()} className="grid size-11 place-items-center rounded"><Close /></button>
          </div>
          <nav aria-label="Mobile" className="flex-1 px-[var(--pad)]">
            <ul>
              {nav.map((n) => (
                <li key={n.id} className="border-b border-white/20">
                  <a href={`/#${n.id}`} onClick={() => menu.current?.close()} aria-current={here === n.id ? "true" : undefined} className={`flex min-h-[54px] items-center text-[23px] ${here === n.id ? "font-bold text-lime" : "font-light"}`}>{n.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="px-[var(--pad)] py-6">
            Open daily, {site.hours}
            <br />
            <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={site.phoneHref}>{site.phone}</a>
          </p>
        </div>
      </dialog>
    </header>
  );
}
