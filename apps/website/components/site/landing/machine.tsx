"use client";

import { useEffect, useRef, useState } from "react";

import { PlainMark } from "@/components/blocks/plain-mark";
import { CalendarIcon } from "@/components/icons/calendar";
import { KeyIcon } from "@/components/icons/key";
import { MoonIcon } from "@/components/icons/moon";
import { ShoppingBagIcon } from "@/components/icons/shopping-bag";
import { SunIcon } from "@/components/icons/sun";
import { WalletIcon } from "@/components/icons/wallet";
import { useLessMotion, useSeen } from "@/components/site/seen";

import { Booking, Checkout, Money, SignIn, START_USE, type Use } from "./machine-screens";

/* What each key puts on the screen. */
const KEYS = [
  { id: "sign-in", label: "Sign in", Icon: KeyIcon, View: SignIn },
  { id: "booking", label: "Booking", Icon: CalendarIcon, View: Booking },
  { id: "money", label: "Money", Icon: WalletIcon, View: Money },
  { id: "checkout", label: "Checkout", Icon: ShoppingBagIcon, View: Checkout },
] as const;
/* What the shell is made of. Each brings its own accent to the screen. */
const COLOURS = ["Silver", "Graphite", "Midnight", "Pine", "Copper"];
const MOST = 28;
const LAMPS = 25;
const START = { key: 0, corner: 14, colour: 0, dark: true };
type State = typeof START;

/* What it does while nobody has touched it: one control at a time, and the eyes look at it. */
const TOUR: (Partial<State> & { look: string })[] = [
  { key: 1, look: "key-1" },
  { corner: 26, look: "dial" },
  { colour: 3, look: "colour-3" },
  { key: 2, look: "key-2" },
  { dark: false, look: "mode" },
  { colour: 1, look: "colour-1" },
  { key: 3, look: "key-3" },
  { corner: 4, look: "dial" },
  { dark: true, look: "mode" },
  { colour: 2, look: "colour-2" },
  { key: 0, look: "key-0" },
  { corner: 14, look: "dial" },
  { colour: 0, look: "colour-0" },
];

/** A machine to play with: the keys pick a screen, the dial rounds its corners, the five finishes change its shell and the accent of the screen, and the switch turns that dark. What is on the screen works too. */
export function Machine() {
  const [{ key, corner, colour, dark }, set] = useState(START);
  const [box, seen] = useSeen<HTMLDivElement>(0.4);
  const [use, setUse] = useState<Use>(START_USE);
  const [playing, setPlaying] = useState(true);
  /* It waits while a mouse is over it, so it never changes something just when someone reaches for it. */
  const [over, setOver] = useState(false);
  const still = useLessMotion();
  const step = useRef(0);
  const shell = useRef<HTMLDivElement>(null);

  /* The eyes look at a place of the page. */
  const look = (x: number, y: number) => {
    const eyes = shell.current!.querySelector<HTMLElement>(".ld-eyes")!;
    const own = eyes.getBoundingClientRect();
    const [dx, dy] = [x - own.left - own.width / 2, y - own.top - own.height / 2];
    const far = Math.hypot(dx, dy) || 1;
    const reach = Math.min(1, far / 160);
    eyes.style.setProperty("--ex", ((dx / far) * reach).toFixed(3));
    eyes.style.setProperty("--ey", ((dy / far) * reach).toFixed(3));
  };
  useEffect(() => {
    if (!seen || !playing || over || still) return;
    let timer: ReturnType<typeof setTimeout>;
    const turn = () => {
      const { look: at, ...next } = TOUR[step.current++ % TOUR.length];
      const part = shell.current!.querySelector<HTMLElement>(`[data-part="${at}"]`);
      if (part) {
        const own = part.getBoundingClientRect();
        look(own.left + own.width / 2, own.top + own.height / 2);
        part.dataset.used = "";
        setTimeout(() => delete part.dataset.used, 260);
      }
      set((was) => ({ ...was, ...next }));
      timer = setTimeout(turn, 1900);
    };
    timer = setTimeout(turn, 900);
    return () => clearTimeout(timer);
  }, [seen, playing, over, still]);

  /* With a mouse over it the machine leans a little, and the eyes follow. */
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    setOver(true);
    look(e.clientX, e.clientY);
    if (still || e.buttons) return;
    const own = box.current!.getBoundingClientRect();
    shell.current!.style.setProperty("--lean-y", `${((e.clientX - own.left) / own.width - 0.5) * 4}deg`);
    shell.current!.style.setProperty("--lean-x", `${((e.clientY - own.top) / own.height - 0.5) * -4}deg`);
  };
  const onLeave = () => {
    setOver(false);
    shell.current!.style.removeProperty("--lean-x");
    shell.current!.style.removeProperty("--lean-y");
  };

  /* Someone who takes over keeps it. */
  const change = (next: Partial<State>) => {
    setPlaying(false);
    set((was) => ({ ...was, ...next }));
  };
  return (
    <div ref={box} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={shell} className="ld-con" data-tone={colour}>
        <div className="ld-con-body">
          <div className="ld-grip" data-side="left">
            <div className="ld-face" aria-hidden>
              <span className="ld-eyes">
                <i />
                <i />
              </span>
              <span className="ld-name">
                <PlainMark mono small={false} /> Plain UI
              </span>
            </div>
            <div className="ld-tray ld-keys" role="group" aria-label="Screen">
              {KEYS.map(({ id, label, Icon }, n) => (
                <button key={id} type="button" data-part={`key-${n}`} aria-pressed={n === key} onClick={() => change({ key: n })} className="ld-key">
                  <span>
                    <Icon variant="solid" />
                    {label}
                    <i />
                  </span>
                </button>
              ))}
            </div>
            <span aria-hidden className="ld-holes" />
          </div>

          <div className="ld-bezel">
            {/* The dark copy lies over the light one. Light comes down from the top, and the dark comes back up from below, with a line of light at the edge between them. */}
            <div className="ld-glass" data-dark={dark || undefined} style={{ "--corner": `${corner}px` } as React.CSSProperties} onPointerDownCapture={() => setPlaying(false)} onFocusCapture={() => setPlaying(false)}>
              {(["light", "dark"] as const).map((copy) => (
                <div key={copy} className={`ld-copy ${copy}`} inert={(copy === "dark") !== dark}>
                  {KEYS.map(({ id, View }, n) => (
                    <div key={id} className="ld-view" data-show={n === key || undefined} inert={n !== key}>
                      <View use={use} set={(next) => setUse((was) => ({ ...was, ...next }))} copy={copy} />
                    </div>
                  ))}
                </div>
              ))}
              <span aria-hidden className="ld-sweep" />
            </div>
          </div>

          <div className="ld-grip" data-side="right">
            <div className="ld-round-tray" data-part="dial">
              <Dial value={corner} onChange={(to) => change({ corner: to })} />
              <span aria-hidden className="ld-tag">
                Corners <b className="tabular-nums">{corner}</b>
              </span>
            </div>
            <div className="ld-tray ld-jewels" role="group" aria-label="Finish">
              {COLOURS.map((name, n) => (
                <button key={name} type="button" data-part={`colour-${n}`} data-tone={n} aria-label={name} aria-pressed={n === colour} onClick={() => change({ colour: n })} className="ld-jewel">
                  <i />
                </button>
              ))}
            </div>
            <button type="button" role="switch" data-part="mode" aria-checked={dark} aria-label="Dark mode on the screen" onClick={() => change({ dark: !dark })} className="ld-tray ld-rocker">
              <span aria-hidden>
                <SunIcon play="none" variant="solid" />
                <MoonIcon play="none" variant="solid" />
                <i />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A ring of lamps around the dial, lit up to its value. */
function Lamps({ value }: { value: number }) {
  const on = (value / MOST) * (LAMPS - 1);
  return (
    <svg viewBox="-100 -100 200 200" className="ld-lamps" aria-hidden>
      {Array.from({ length: LAMPS }, (_, n) => (
        <circle key={n} cy="-86" r="4.6" transform={`rotate(${(n / (LAMPS - 1)) * TURN - TURN / 2})`} data-on={n <= on || undefined} />
      ))}
    </svg>
  );
}

const TURN = 270;
/** Where a place is around the middle, in degrees from the top. */
const angleOf = (e: React.PointerEvent) => {
  const own = e.currentTarget.getBoundingClientRect();
  return (Math.atan2(e.clientX - own.left - own.width / 2, own.top + own.height / 2 - e.clientY) * 180) / Math.PI;
};

/**
 * It is held anywhere and goes round with the hand, as a real one does. A press on the lamps goes straight there. The
 * whole ring takes the hand, so there is nothing small to hit.
 */
function Dial({ value, onChange }: { value: number; onChange: (to: number) => void }) {
  const hold = useRef<{ angle: number; turned: number; moved: boolean; ring: boolean }>(undefined);
  const put = (to: number) => onChange(Math.max(0, Math.min(MOST, Math.round(to))));
  const end = (e: React.PointerEvent) => {
    const was = hold.current;
    hold.current = undefined;
    if (was && !was.moved && e.type === "pointerup" && was.ring) put(((Math.max(-TURN / 2, Math.min(TURN / 2, angleOf(e))) + TURN / 2) / TURN) * MOST);
  };
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Corners"
      aria-valuemin={0}
      aria-valuemax={MOST}
      aria-valuenow={value}
      aria-valuetext={`${value} pixels`}
      className="ld-dial"
      style={{ "--turn": `${(value / MOST) * TURN - TURN / 2}deg` } as React.CSSProperties}
      onPointerDown={(e) => {
        if (e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        const own = e.currentTarget.getBoundingClientRect();
        const far = Math.hypot(e.clientX - own.left - own.width / 2, e.clientY - own.top - own.height / 2) / own.width;
        hold.current = { angle: angleOf(e), turned: (value / MOST) * TURN, moved: false, ring: far > 0.36 };
      }}
      onPointerMove={(e) => {
        const now = hold.current;
        if (!now) return;
        const angle = angleOf(e);
        /* The short way round, also past the bottom. */
        const by = ((angle - now.angle + 540) % 360) - 180;
        if (!now.moved && Math.abs(by) < 2) return;
        now.moved = true;
        now.angle = angle;
        /* A little past its end it stops, so it answers at once on the way back. */
        now.turned = Math.max(-12, Math.min(TURN + 12, now.turned + by));
        put((now.turned / TURN) * MOST);
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={(e) => {
        const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5, Home: -MOST, End: MOST }[e.key];
        if (!by) return;
        e.preventDefault();
        put(value + by);
      }}
    >
      <Lamps value={value} />
      <span className="ld-knob">
        <i />
      </span>
    </div>
  );
}
