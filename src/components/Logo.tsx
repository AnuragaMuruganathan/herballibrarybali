import { BOWL, HERB, LEAVES, LIBRARY, SCRIPT } from "./logo-paths";

const LIME = "#A5CD39";
const AQUA = "#5BC3BE";

/** Horizontal lockup, as used in the original site header. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 3640 800" className={className} role="img" aria-label="Herb Library, Cuisine by Nature" fillRule="evenodd">
      <g transform="translate(-1060 0)">
        {LEAVES.map((d, i) => <path key={i} d={d} fill={LIME} />)}
        <path d={BOWL} fill={AQUA} />
      </g>
      <g transform="translate(835 -800)">
        <path d={HERB} fill={LIME} />
        <path d={LIBRARY} fill={AQUA} />
        <path d={SCRIPT} fill={LIME} />
      </g>
    </svg>
  );
}

/** The six-leaf offering mark on its own. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="1060 0 700 795" className={className} aria-hidden="true" fillRule="evenodd">
      {LEAVES.map((d, i) => <path key={i} d={d} fill={LIME} data-leaf />)}
      <path d={BOWL} fill={AQUA} data-bowl />
    </svg>
  );
}

/** One leaf from the logo, stamped on book spines like a binder's mark. */
export function Leaf({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="1304 0 214 318" className={className} style={style} aria-hidden="true" fillRule="evenodd">
      <path d={LEAVES[0]} fill="currentColor" />
    </svg>
  );
}
