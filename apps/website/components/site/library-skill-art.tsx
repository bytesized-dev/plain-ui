/*
 * Small drawings of what each skill does, for the Library menu. They say the same as the pictures on
 * the skills page (skill-art.tsx), in the lines of library-art.tsx: grey, with one thing in the accent.
 */
const PAPER = "fill-canvas stroke-ink-3/55";
const TEXT = "fill-ink-3/45";
const INK = "fill-ink-2";
const BRAND = "fill-brand";

const Art = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 148 92" aria-hidden className="block min-h-0 w-full flex-1">
    {children}
  </svg>
);
const Bar = ({ x, y, w, h = 3, className = TEXT }: { x: number; y: number; w: number; h?: number; className?: string }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} className={className} />;

/* The page anyone gets on the left, three equal boxes. On the right one large sum leads. */
const Slop = () => (
  <Art>
    <rect x="12.5" y="11.5" width="123" height="76" rx="7" className={PAPER} />
    <Bar x={21} y={20} w={26} />
    {[21, 38, 55].map((x) => (
      <g key={x}>
        <rect x={x} y="30.5" width="13" height="19" rx="2.5" className="fill-none stroke-ink-3/45" />
        <Bar x={x + 3} y={34} w={5} h={2} />
        <Bar x={x + 3} y={39} w={7} />
      </g>
    ))}
    {[58, 66, 74].map((y) => (
      <Bar key={y} x={21} y={y} w={47} h={2.5} />
    ))}
    <Bar x={85} y={20} w={14} h={2.5} />
    <Bar x={85} y={28} w={38} h={9} className="fill-ink" />
    {[50, 61, 72].map((y, n) => (
      <g key={y}>
        <Bar x={85} y={y} w={[20, 24, 17][n]} className={n ? TEXT : INK} />
        <Bar x={116} y={y} w={11} className={n ? TEXT : INK} />
      </g>
    ))}
    <path d="M74.5 6v86" className="stroke-brand" strokeWidth="1.25" />
    <circle cx="74.5" cy="50" r="7" className={BRAND} />
    <path d="m72.5 47.5-2.5 2.5 2.5 2.5M76.5 47.5l2.5 2.5-2.5 2.5" fill="none" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className="stroke-brand-ink" />
  </Art>
);

/* Every space between two things is as high as the others. */
const Rules = () => (
  <Art>
    <rect x="35.5" y="8.5" width="77" height="79" rx="7" className={PAPER} />
    <Bar x={44} y={17} w={26} h={4} className={INK} />
    {[25, 43, 61].map((y) => (
      <rect key={y} x="44" y={y} width="60" height="6" className="fill-brand/30" />
    ))}
    {[31.5, 49.5].map((y) => (
      <rect key={y} x="44.5" y={y} width="59" height="11" rx="3" className="fill-none stroke-ink-3/55" />
    ))}
    <rect x="44" y="67" width="60" height="12" rx="6" className="fill-ink" />
    <path d="M44 4v88M104 4v88" strokeDasharray="2 2.5" className="stroke-brand/70" />
  </Art>
);

/* Loading, empty, failed and saved. */
const States = () => (
  <Art>
    {[
      [13.5, 10.5],
      [77.5, 10.5],
      [13.5, 51.5],
      [77.5, 51.5],
    ].map(([x, y]) => (
      <rect key={`${x} ${y}`} x={x} y={y} width="57" height="35" rx="6" className={PAPER} />
    ))}
    <Bar x={22} y={19} w={40} />
    <Bar x={22} y={26.5} w={30} />
    <Bar x={22} y={34} w={18} />
    <Bar x={86} y={20} w={28} className={INK} />
    <rect x="86" y="29" width="20" height="9" rx="4.5" className="fill-ink-3/35" />
    <circle cx="24" cy="62.5" r="2.5" className="fill-ink" />
    <Bar x={30} y={61} w={26} className={INK} />
    <rect x="22" y="70" width="20" height="9" rx="4.5" className="fill-ink-3/35" />
    <circle cx="106" cy="69" r="9" className={BRAND} />
    <path d="m102 69.3 2.8 2.8 5.2-5.8" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="stroke-brand-ink" />
  </Art>
);

/* A light phone and a dark one, and the button that the Tab key is on. */
const Try = () => (
  <Art>
    <path d="M25 92V20a8 8 0 0 1 8-8h27a8 8 0 0 1 8 8v72Z" className="fill-ink" />
    <Bar x={33} y={24} w={18} h={3.5} className="fill-page/70" />
    <Bar x={33} y={34} w={27} className="fill-page/30" />
    <Bar x={33} y={41} w={20} className="fill-page/30" />
    <rect x="33" y="58" width="27" height="11" rx="5.5" className="fill-page" />
    <path d="M80.5 92V28a8 8 0 0 1 8-8h27a8 8 0 0 1 8 8v64Z" className={PAPER} />
    <Bar x={89} y={32} w={18} h={3.5} className={INK} />
    <Bar x={89} y={42} w={26} />
    <Bar x={89} y={49} w={20} />
    <rect x="89" y="66" width="26" height="11" rx="5.5" className="fill-ink" />
    <rect x="86" y="63" width="32" height="17" rx="8.5" fill="none" strokeWidth="1.75" className="stroke-brand" />
  </Art>
);

/** By the id of the skill in lib/skills.ts. */
export const SKILL_DRAWINGS: Record<string, React.ReactNode> = { "kill-ai-slop": <Slop />, "design-rules": <Rules />, "build-a-screen": <States />, "test-like-a-real-user": <Try /> };
