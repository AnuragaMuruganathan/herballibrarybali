/* eslint-disable @next/next/no-img-element -- sizes are built in advance by scripts/images.mjs, so no image service is used */
import manifest from "@/data/images.json";

const all = manifest as Record<string, { w: number[]; h: number }>;
const url = (name: string, w: number) => `/img/${name}-${w}.webp`;

type Props = { name: string; alt: string; sizes?: string; className?: string; eager?: boolean; style?: React.CSSProperties; draggable?: boolean };

/** Picture with ready-made WebP widths. Lazy unless `eager`, with its ratio reserved so nothing jumps. */
export function Img({ name, alt, sizes = "100vw", className, eager, style, draggable }: Props) {
  const { w, h } = all[name];
  const max = w[w.length - 1];
  return (
    <img
      src={url(name, w[Math.min(1, w.length - 1)])}
      srcSet={w.length > 1 ? w.map((x) => `${url(name, x)} ${x}w`).join(", ") : undefined}
      sizes={w.length > 1 ? sizes : undefined}
      width={max}
      height={h}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={className}
      style={style}
      draggable={draggable}
    />
  );
}

export const FILL = "absolute inset-0 h-full w-full object-cover";
