"use client";
import { createContext, useCallback, useContext, useId, useRef, useState } from "react";
import { at, site, whatsapp } from "@/lib/site";
import { useBaliNow } from "./useBaliNow";
import { Close } from "./Icons";

const Ctx = createContext<(occasion?: string, date?: string, time?: string) => void>(() => {});

export function ReserveProvider({ children }: { children: React.ReactNode }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [preset, setPreset] = useState<{ occasion?: string; date?: string; time?: string; n: number }>({ n: 0 });
  const open = useCallback((occasion?: string, date?: string, time?: string) => {
    setPreset((p) => ({ occasion, date, time, n: p.n + 1 }));
    dlg.current?.showModal();
  }, []);
  return (
    <Ctx.Provider value={open}>
      {children}
      <dialog
        ref={dlg}
        aria-labelledby="reserve-title"
        onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }}
        className="pop m-auto max-h-[calc(100svh-24px)] w-[min(560px,calc(100vw-24px))] overflow-y-auto overscroll-contain rounded-md bg-paper p-0 text-ink backdrop:bg-teal-950/80"
      >
        <div className="on-light p-6 sm:p-8">
          <div className="mb-5 flex items-start justify-between gap-4">
            <h2 id="reserve-title" className="h2">Book a table</h2>
            <button type="button" onClick={() => dlg.current?.close()} aria-label="Close booking" className="-mr-2 -mt-1 grid size-11 shrink-0 place-items-center rounded hover:bg-mist"><Close /></button>
          </div>
          <ReserveForm key={preset.n} occasion={preset.occasion} date={preset.date} time={preset.time} />
        </div>
      </dialog>
    </Ctx.Provider>
  );
}

type BtnProps = { children: React.ReactNode; occasion?: string; date?: string; time?: string; className?: string };

/** Opens the booking dialog. Without JavaScript it is a plain link to the booking form in the last section. */
export function ReserveButton({ children, occasion, date, time, className = "btn btn-lime" }: BtnProps) {
  const open = useContext(Ctx);
  return (
    <a
      href={at("contact")}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        open(occasion, date, time);
      }}
    >
      {children}
    </a>
  );
}

const times = Array.from({ length: 29 }, (_, i) => {
  const m = 7 * 60 + i * 30;
  const h = Math.floor(m / 60);
  return `${((h + 11) % 12) + 1}:${m % 60 ? "30" : "00"} ${h < 12 ? "AM" : "PM"}`;
});

const pretty = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function ReserveForm({ occasion, date, time = "7:00 PM", bar = false }: { occasion?: string; date?: string; time?: string; bar?: boolean }) {
  const id = useId();
  const now = useBaliNow();
  const [err, setErr] = useState<string | null>(null);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const d = Object.fromEntries(new FormData(f)) as Record<string, string>;
    const problem = !d.date ? "Choose a date for your table." : now && d.date < now.iso ? "That date has passed. Choose today or later." : null;
    setErr(problem);
    if (problem) {
      (f.elements.namedItem("date") as HTMLInputElement).focus();
      return;
    }
    const lines = [
      `Hello Herb Library, I would like to book${occasion ? `: ${occasion}` : " a table"}.`,
      `Date: ${pretty(d.date)}`,
      `Time: ${d.time}`,
      `Guests: ${d.guests}`,
      d.name && `Name: ${d.name}`,
      d.note && `Note: ${d.note}`,
    ].filter(Boolean);
    window.open(whatsapp(lines.join("\n")), "_blank", "noopener");
  }

  const label = "block font-semibold";
  const wide = bar ? "col-span-2 sm:col-span-3" : "col-span-2";
  return (
    <form onSubmit={submit} noValidate className={bar ? "grid grid-cols-2 items-end gap-[var(--joint)] sm:grid-cols-3" : "grid grid-cols-2 gap-[var(--joint)]"}>
      {occasion && <p className={`${wide} rounded bg-lime-200 px-4 py-3 font-semibold`}>{occasion}</p>}
      <div className={bar ? "col-span-2 sm:col-span-1" : wide}>
        <label className={label} htmlFor={`${id}d`}>Date</label>
        <input id={`${id}d`} name="date" type="date" defaultValue={date} min={now?.iso} required className="field h-[50px]" aria-invalid={!!err} aria-describedby={err ? `${id}e` : undefined} onChange={() => setErr(null)} />
      </div>
      <div>
        <label className={label} htmlFor={`${id}t`}>Time</label>
        <select id={`${id}t`} name="time" defaultValue={time.replace("\u00a0", " ")} className="field h-[50px]">
          {times.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className={label} htmlFor={`${id}g`}>Guests</label>
        <select id={`${id}g`} name="guests" defaultValue="2" className="field h-[50px]">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => <option key={n}>{n}</option>)}
          <option>More than 10</option>
        </select>
      </div>
          <div className={bar ? "col-span-2 sm:col-span-1" : wide}>
            <label className={label} htmlFor={`${id}n`}>Your name</label>
            <input id={`${id}n`} name="name" autoComplete="name" className="field" />
          </div>
          <div className={bar ? "col-span-2 sm:col-span-1" : wide}>
            <label className={label} htmlFor={`${id}o`}>{bar ? "Allergies" : "Allergies or requests (optional)"}</label>
            {bar ? <input id={`${id}o`} name="note" autoComplete="off" className="field" /> : <textarea id={`${id}o`} name="note" rows={2} className="field" />}
          </div>
      <button type="submit" className={`btn btn-lime !px-2 ${bar ? "col-span-2 sm:col-span-1" : wide}`}>Send on WhatsApp</button>
      <p id={`${id}e`} role="alert" className={`${err ? "" : "hidden"} ${wide} font-semibold`}>{err}</p>
      {!bar && (
        <p className={`${wide} mt-3 text-[16px]`}>
          This opens WhatsApp with your details filled in. Prefer to book online?{" "}
          <a className="font-semibold underline underline-offset-4" href={site.onlineBooking} target="_blank" rel="noopener noreferrer">Use the booking page</a>.
        </p>
      )}
    </form>
  );
}
