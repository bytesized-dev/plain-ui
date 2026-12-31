import { swing } from "@/components/icons/icon-motion";

/*
 * Small drawings for the library: the same app from far to near. A product is a
 * set of pages, a screen is one of them, a block is a part of it, a component is
 * a piece of that, and an icon is the smallest. A skill is a sheet your agent reads. Lines in grey, one thing in the
 * accent. Drawn on the server. The `art-` classes are the moves, in app/site.css:
 * each starts and ends where the drawing rests, so it can go round without a jump.
 * A round takes as long as the bell of the icons swings, so the two keep one pace.
 */
const ROUND = { "--art-round": `${swing(0).duration}ms` } as React.CSSProperties;
const PAPER = "fill-surface stroke-ink-3/55";
const TEXT = "fill-ink-3/45";

function Art({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="12 4 68 58" strokeWidth="1.5" aria-hidden style={ROUND} className="block h-auto w-9 shrink-0 overflow-visible">
      {children}
    </svg>
  );
}

export const ProductsArt = () => (
  <Art>
    <rect x="25.5" y="9.5" width="42" height="34" rx="5" className={`${PAPER} art-page-far`} />
    <rect x="20.5" y="14.5" width="52" height="38" rx="5" className={`${PAPER} art-page-near`} />
    <rect x="14.5" y="19.5" width="63" height="40" rx="5" className={PAPER} />
    <path d="M30.5 20v39" className="stroke-ink-3/45" />
    <circle cx="22.5" cy="27.5" r="2.5" className="fill-brand" />
    <path d="M19 35h7M19 40h7M19 45h5" strokeWidth="2.2" strokeLinecap="round" className="stroke-ink-3/45" />
    <rect x="36" y="25" width="16" height="3" rx="1.5" className={TEXT} />
    <rect x="36.5" y="33.5" width="16" height="19" rx="3" className="fill-none stroke-ink-3/45" />
    <rect x="56.5" y="33.5" width="16" height="19" rx="3" className="fill-none stroke-ink-3/45" />
  </Art>
);

export const ScreensArt = () => (
  <Art>
    <rect x="12.5" y="8.5" width="67" height="51" rx="6" className={PAPER} />
    <rect x="20" y="16" width="20" height="3.5" rx="1.75" className={TEXT} />
    <circle cx="70" cy="17.75" r="3" className={TEXT} />
    <path d="M20 51.5h52" className="stroke-ink-3/45" />
    {[
      [22, 12],
      [31, 18],
      [40, 9],
      [49, 22],
      [58, 15],
      [67, 19],
    ].map(([x, h], n) => (
      <rect key={x} x={x} y={51 - h} width="5" height={h} rx="1.5" className={n === 3 ? "art-bar-main fill-brand" : `${TEXT} ${n % 2 ? "art-bar-b" : "art-bar-a"}`} />
    ))}
  </Art>
);

export const BlocksArt = () => (
  <Art>
    <rect x="16.5" y="12.5" width="59" height="43" rx="7" className={PAPER} />
    {[22, 34, 46].map((y, n) => (
      <g key={y}>
        <circle cx="26" cy={y} r="3.4" className={TEXT} />
        <rect x="34" y={y - 1.75} width={[24, 30, 18][n]} height="3.5" rx="1.75" className={`${TEXT} ${["art-row-a", "art-row-b", "art-row-c"][n]}`} />
      </g>
    ))}
    <circle cx="26" cy="34" r="3.6" className="art-pick fill-brand" />
  </Art>
);

export const ComponentsArt = () => (
  <Art>
    <rect x="15.5" y="12.5" width="61" height="18" rx="9" className={PAPER} />
    <rect x="32" y="19.75" width="28" height="3.5" rx="1.75" className={`${TEXT} art-word`} />
    <rect x="15" y="38" width="31" height="18" rx="9" className="fill-ink-3" />
    <rect x="15" y="38" width="31" height="18" rx="9" className="art-on fill-brand" />
    <circle cx="37" cy="47" r="6.5" className="art-knob fill-brand-ink" />
    <circle cx="67.5" cy="47" r="8.5" className={PAPER} />
    <path d="m64 47.2 2.4 2.4 4.6-5" pathLength="1" strokeDasharray="1" fill="none" strokeWidth="1.9" strokeLinejoin="round" className="art-check stroke-ink-3" />
  </Art>
);

export const IconsArt = () => (
  <Art>
    <g className="art-bell">
      <path d="M46 12.5a13 13 0 0 1 13 13v7.2c0 2.3.8 4.5 2.3 6.3l1.7 2.1c1 1.3.1 3.2-1.5 3.2h-31c-1.6 0-2.5-1.9-1.5-3.2l1.7-2.1a10 10 0 0 0 2.3-6.3v-7.2a13 13 0 0 1 13-13Z" strokeWidth="2" strokeLinejoin="round" className="fill-surface stroke-ink-3" />
      <path d="M41 49.5a5 5 0 0 0 10 0" fill="none" strokeWidth="2" strokeLinecap="round" className="art-clapper stroke-ink-3" />
      <circle cx="57" cy="17" r="5.5" className="art-dot fill-brand" />
    </g>
  </Art>
);

/* A light low in a corner, in rings that swell one after the other. */
export const GradientsArt = () => (
  <Art>
    <rect x="14.5" y="11.5" width="63" height="45" rx="7" className={PAPER} />
    <path d="M77 22.5V50a6 6 0 0 1-6 6H33a44 44 0 0 1 44-33.5Z" className="fill-ink-3/20 art-ring-a" />
    <path d="M77 32.5V50a6 6 0 0 1-6 6H44.5a33 33 0 0 1 32.5-23.5Z" className="fill-ink-3/35 art-ring-b" />
    <path d="M77 42.5V50a6 6 0 0 1-6 6H56.5A21.5 21.5 0 0 1 77 42.5Z" className="fill-brand" />
  </Art>
);

export const SkillsArt = () => (
  <Art>
    <path d="M30.5 5.5h22l12 12v36a6 6 0 0 1-6 6h-28a6 6 0 0 1-6-6v-42a6 6 0 0 1 6-6Z" className={PAPER} />
    <path d="M52.5 5.5v8a4 4 0 0 0 4 4h8" fill="none" className="stroke-ink-3/45" />
    {[24, 36, 48].map((y, n) => (
      <g key={y}>
        <path d={`m31 ${y} 2.4 2.4 4.6-5`} pathLength="1" strokeDasharray="1" fill="none" strokeWidth={n === 2 ? 2.4 : 1.9} strokeLinecap="round" strokeLinejoin="round" className={["art-tick-a stroke-ink-3", "art-tick-b stroke-ink-3", "art-check stroke-brand"][n]} />
        <rect x="43" y={y - 1.75} width={[15, 11, 14][n]} height="3.5" rx="1.75" className={TEXT} />
      </g>
    ))}
  </Art>
);
