"use client";

import { useEffect, useRef, useState } from "react";

import { PlainMark } from "@/components/blocks/plain-mark";
import { useLessMotion } from "@/components/site/seen";

/* The hills on the wallpaper, from the back to the front. Their colours are mixed from --tone in app/sales.css. */
const HILLS = [
  "M0 300C180 190 330 210 520 300S900 430 1200 210V700H0Z",
  "M0 420C160 330 300 300 470 390S820 560 1200 330V700H0Z",
  "M0 480C230 520 380 400 600 450S960 640 1200 470V700H0Z",
  "M0 610C200 520 420 560 610 600S980 650 1200 560V700H0Z",
];

const clock = new Intl.DateTimeFormat("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" });

/** The time of whoever looks. The server can't know it, so it comes after that. */
function Clock() {
  const [now, setNow] = useState<string>();
  useEffect(() => {
    const tell = () => setNow(clock.format(new Date()).replace(",", ""));
    const first = requestAnimationFrame(tell);
    const every = setInterval(tell, 10_000);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(every);
    };
  }, []);
  return <span className="tabular-nums">{now}</span>;
}

/** A computer: a wallpaper in the colour of `data-tone`, a line at the top with what is open, and whatever stands on it. */
export function Desk({ name, children, ...rest }: { /** What is open. */ name: string } & React.ComponentProps<"div">) {
  return (
    <div className="sl-desk-room">
      <div {...rest} className="sl-desk">
        <svg aria-hidden viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="sl-hills">
          {HILLS.map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
        <div aria-hidden className="sl-menu">
          <PlainMark mono className="size-3.5" />
          <span className="font-semibold">{name}</span>
          <span className="ml-auto">
            <Clock />
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

/** How much larger an icon gets under the pointer, and how many icons away that is still felt. */
const GROWS = 0.62;
const REACH = 2.6;
/** On a phone the icons are a row to swipe, and none of them grows. */
const swiped = (row: HTMLElement) => getComputedStyle(row).overflowX === "auto";

/**
 * The icons at the bottom. They grow near the pointer or the focus, and each has its name over it. On a phone they are a row to swipe.
 * How far an icon is comes from where it rests and not from where it is, so nothing trembles while they grow.
 */
export function Dock({ apps, at, open, onPick }: { apps: { slug: string; title: string; logo: React.ReactNode }[]; at: number; /** Whether the window of the app stands on the desk. */ open: boolean; onPick: (n: number) => void }) {
  const row = useRef<HTMLDivElement>(null);
  const still = useLessMotion();
  const [hop, setHop] = useState<{ n: number; time: number }>();
  /* On a phone the open one stays in view, and the page does not move for it. */
  useEffect(() => {
    const el = row.current!;
    const one = el.children[at] as HTMLElement;
    if (swiped(el)) el.scrollTo({ left: one.offsetLeft - el.clientWidth / 2 + one.offsetWidth / 2, behavior: still ? "auto" : "smooth" });
  }, [at, still]);
  /** `x` counts in icons from the first one. Without it they all rest. */
  const grow = (x?: number) => {
    for (const [n, one] of [...row.current!.children].entries()) {
      const far = x === undefined || still || swiped(row.current!) ? REACH : Math.min(REACH, Math.abs(n - x));
      (one as HTMLElement).style.setProperty("--grow", String(1 + (GROWS * (1 + Math.cos((Math.PI * far) / REACH))) / 2));
    }
  };
  const near = (event: React.PointerEvent) => {
    const el = row.current!;
    if (event.pointerType !== "mouse" || swiped(el)) return;
    const box = el.getBoundingClientRect();
    const step = parseFloat(getComputedStyle(el).getPropertyValue("--step"));
    grow((event.clientX - box.left - box.width / 2) / step + (apps.length - 1) / 2);
  };
  return (
    <div
      ref={row}
      role="group"
      aria-label="App to show"
      className="sl-dock"
      onPointerMove={near}
      onPointerLeave={() => grow()}
      onFocus={(event) => event.target.matches(":focus-visible") && grow([...row.current!.children].indexOf(event.target))}
      onBlur={(event) => event.currentTarget.contains(event.relatedTarget) || grow()}
    >
      {apps.map((one, n) => (
        <button
          key={one.slug}
          type="button"
          aria-pressed={n === at && open}
          aria-label={one.title}
          onClick={(event) => {
            setHop({ n, time: event.timeStamp });
            onPick(n);
          }}
          className="sl-app"
        >
          <span aria-hidden className="sl-name">
            {one.title}
          </span>
          <span key={hop?.n === n ? hop.time : 0} data-hop={hop?.n === n || undefined} className="sl-icon">
            {one.logo}
          </span>
        </button>
      ))}
    </div>
  );
}
