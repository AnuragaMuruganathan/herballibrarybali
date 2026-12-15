const P = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "square" as const, "aria-hidden": true };
export const Arrow = ({ className = "size-5" }) => <svg viewBox="0 0 24 24" className={className} {...P}><path d="M4 12h15M13 6l6 6-6 6" /></svg>;
export const Back = ({ className = "size-5" }) => <svg viewBox="0 0 24 24" className={className} {...P}><path d="M20 12H5M11 6l-6 6 6 6" /></svg>;
export const Close = ({ className = "size-6" }) => <svg viewBox="0 0 24 24" className={className} {...P}><path d="M5 5l14 14M19 5L5 19" /></svg>;
export const Burger = ({ className = "size-7" }) => <svg viewBox="0 0 24 24" className={className} {...P}><path d="M3 7h18M3 12h18M3 17h18" /></svg>;
