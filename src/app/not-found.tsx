import { FILL, Img } from "@/components/Img";
import { at } from "@/lib/site";

export default function NotFound() {
  return (
    <section id="top" aria-labelledby="nf-h" className="board last text-white lg:grid-cols-[1.25fr_1fr]">
      <div className="tile aspect-[4/2.6] lg:aspect-auto"><Img name="reading-shelf" alt="Guest reading a cloth-bound menu by the fruit shelves" sizes="(max-width: 1023px) 120vw, 56vw" className={`${FILL} object-[62%_50%]`} /></div>
      <div className="tile pad flex flex-col justify-center gap-4 bg-teal-800">
        <h1 id="nf-h" className="h2">We cannot find that page on the shelf</h1>
        <p>Everything now lives on one page. Start again with the menu.</p>
        <div className="flex gap-[var(--joint)]"><a href={at("menu")} className="btn btn-lime">See the menu</a><a href={at("top")} className="btn btn-line">Home</a></div>
      </div>
    </section>
  );
}
