"use client";

import { useEffect, useRef, useState } from "react";

import { PlainMark } from "@/components/blocks/plain-mark";
import { ArrowUpIcon } from "@/components/icons/arrow-up";
import { CheckIcon } from "@/components/icons/check";
import { cn } from "@/lib/utils";

/*
 * What is on the screen of the machine. All of it can be used: type in it, pick, pay and start over. Nothing leaves the
 * page. There is a light and a dark copy of each, so what someone did is kept in one place and given to both.
 */
export type Use = {
  email: string;
  password: string;
  signed: Wait;
  day: number;
  time: string;
  booked: Wait;
  month: number;
  sent: number;
  plan: number;
  card: string;
  paid: Wait;
};
/** Not yet, on its way, or done. */
type Wait = "" | "busy" | "done";
export const START_USE: Use = { email: "", password: "", signed: "", day: 15, time: "10:30", booked: "", month: 7, sent: 0, plan: 1, card: "4242 4242 4242 4242", paid: "" };

type Props = { use: Use; set: (next: Partial<Use>) => void; /** Which copy it is, for the names of the fields. */ copy: string };

/** Something that takes a moment, as it does in an app. */
function useBusy(set: Props["set"]) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (name: "signed" | "booked" | "paid") => {
    set({ [name]: "busy" });
    timer.current = setTimeout(() => set({ [name]: "done" }), 850);
  };
}

function Done({ title, line, again, onAgain }: { title: string; line: string; again: string; onAgain: () => void }) {
  return (
    <div className="ld-ui ld-done" role="status">
      <span className="ld-mark mx-auto text-[26px]!">
        <CheckIcon />
      </span>
      <p className="mt-4 text-center text-[21px] font-semibold tracking-[-0.03em]">{title}</p>
      <p className="mt-1 text-center text-[13px] text-ink-2">{line}</p>
      <button type="button" className="ld-field mt-6 justify-center font-medium text-ink!" onClick={onAgain}>
        {again}
      </button>
    </div>
  );
}

export function SignIn({ use, set, copy }: Props) {
  const go = useBusy(set);
  const [wrong, setWrong] = useState(false);
  if (use.signed === "done") return <Done title="You are in" line={use.email || "Signed in with a passkey"} again="Sign out" onAgain={() => set({ signed: "", password: "" })} />;
  return (
    <form
      noValidate
      className="ld-ui"
      onSubmit={(e) => {
        e.preventDefault();
        if (!/\S@\S+\.\S/.test(use.email)) return setWrong(true);
        go("signed");
      }}
    >
      <span className="ld-mark mx-auto">
        <PlainMark mono small={false} />
      </span>
      <p className="mt-4 text-center text-[21px] font-semibold tracking-[-0.03em]">Welcome back</p>
      <p className="mt-1 text-center text-[13px] text-ink-2">Sign in to go on with your work.</p>
      <input
        className="ld-field mt-5"
        type="email"
        name={`machine-email-${copy}`}
        autoComplete="off"
        data-1p-ignore=""
        aria-label="Email"
        aria-invalid={wrong || undefined}
        placeholder="you@plainui.dev"
        value={use.email}
        onChange={(e) => {
          setWrong(false);
          set({ email: e.target.value });
        }}
      />
      <input className="ld-field mt-2.5" type="password" name={`machine-password-${copy}`} autoComplete="off" data-1p-ignore="" aria-label="Password" placeholder="Password" value={use.password} onChange={(e) => set({ password: e.target.value })} />
      <button type="submit" className="ld-press mt-2.5" disabled={use.signed === "busy"}>
        {use.signed === "busy" ? "Signing in" : "Sign in"}
      </button>
      <p role="status" className="grid h-9 place-items-center text-[11.5px] text-ink-2">
        {wrong ? "Type an email first, any will do." : "or"}
      </p>
      <button type="button" className="ld-field justify-center font-medium text-ink!" onClick={() => go("signed")}>
        Use a passkey
      </button>
    </form>
  );
}

const TIMES = ["9:00", "10:30", "14:00", "16:30"];
/* Fewer are free on some days. January 2027 starts on a Friday. */
const free = (day: number) => TIMES.filter((_, n) => (day * 7 + n * 5) % 4 !== 0);
const FIRST = 4;
export function Booking({ use, set }: Props) {
  const go = useBusy(set);
  const times = free(use.day);
  const time = times.includes(use.time) ? use.time : times[0];
  if (use.booked === "done") return <Done title="See you then" line={`January ${use.day} at ${time}`} again="Pick another time" onAgain={() => set({ booked: "" })} />;
  return (
    <div className="ld-ui">
      <p className="flex items-center justify-between text-[19px] font-semibold tracking-[-0.03em]">
        January <span className="ld-chip">{times.length} free</span>
      </p>
      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[12.5px] tabular-nums" role="group" aria-label="Day">
        {["M", "T", "W", "T", "F", "S", "S"].map((day, n) => (
          <span key={n} aria-hidden className="pb-1 text-[11px] text-ink-2">
            {day}
          </span>
        ))}
        {Array.from({ length: 31 }, (_, n) => (
          <button key={n} type="button" aria-label={`January ${n + 1}`} aria-pressed={n + 1 === use.day} disabled={(n + FIRST) % 7 > 4} onClick={() => set({ day: n + 1 })} className={cn("ld-day", !n && "col-start-5")}>
            {n + 1}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2 text-center text-[13px]" role="group" aria-label="Time">
        {TIMES.map((one) => (
          <button key={one} type="button" aria-pressed={one === time} disabled={!times.includes(one)} onClick={() => set({ time: one })} className="ld-time">
            {one}
          </button>
        ))}
      </div>
      <button type="button" className="ld-press mt-3" disabled={use.booked === "busy"} onClick={() => go("booked")}>
        {use.booked === "busy" ? "Booking" : `Book ${time}`}
      </button>
    </div>
  );
}

const MONTHS = [
  ["May", 4742.6],
  ["June", 6989.1],
  ["July", 5491.4],
  ["August", 8736.35],
  ["September", 6489.86],
  ["October", 10733.23],
  ["November", 7987.52],
  ["December", 12480.5],
] as const;
const ROWS = [
  ["Studio rent", "-$1,200"],
  ["Invoice 204", "+$3,450"],
  ["Coffee", "-$4.80"],
];
export function Money({ use, set }: Props) {
  const [month, sum] = MONTHS[use.month];
  const last = use.month === MONTHS.length - 1;
  const change = use.month ? Math.round((sum / MONTHS[use.month - 1][1] - 1) * 100) : 0;
  return (
    <div className="ld-ui">
      <p className="text-[13px] text-ink-2">{last ? "Balance" : `Balance in ${month}`}</p>
      <p aria-live="polite" className="flex items-center justify-between text-[33px] leading-tight font-semibold tracking-[-0.045em] tabular-nums">
        ${(sum - (last ? use.sent * 50 : 0)).toLocaleString("en-US", { minimumFractionDigits: 2 })}
        {use.month > 0 && (
          <span className="ld-chip tracking-normal">
            {change > 0 && "+"}
            {change}%
          </span>
        )}
      </p>
      <div className="mt-4 flex h-[104px] items-end gap-2" role="group" aria-label="Month">
        {MONTHS.map(([name, tall], n) => (
          <button key={name} type="button" aria-label={name} aria-pressed={n === use.month} onClick={() => set({ month: n })} className="ld-column">
            <i style={{ height: `${(tall / 12480.5) * 100}%` }} />
          </button>
        ))}
      </div>
      <button type="button" className="ld-press mt-4 gap-1.5" onClick={() => set({ sent: use.sent + 1, month: MONTHS.length - 1 })}>
        <ArrowUpIcon play="none" className="size-4" /> Send $50 to Mia
      </button>
      <div className="mt-1.5">
        {[...(use.sent ? [[use.sent > 1 ? `Mia, ${use.sent} times` : "Mia", `-$${use.sent * 50}`]] : []), ...ROWS].slice(0, 3).map(([name, amount]) => (
          <p key={name} className="ld-line">
            {name} <span className="tabular-nums">{amount}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

const PLANS = [
  ["Monthly", "$12", "Stop any time"],
  ["Yearly", "$96", "Two months free"],
];
export function Checkout({ use, set, copy }: Props) {
  const go = useBusy(set);
  const price = PLANS[use.plan][1];
  const whole = use.card.replace(/\D/g, "").length === 16;
  if (use.paid === "done") return <Done title={`${price} paid`} line={`${PLANS[use.plan][0]} plan, card ending in ${use.card.slice(-4)}`} again="Start over" onAgain={() => set({ paid: "" })} />;
  return (
    <div className="ld-ui">
      <p className="text-[19px] font-semibold tracking-[-0.03em]">Choose a plan</p>
      <div role="group" aria-label="Plan">
        {PLANS.map(([name, sum, line], n) => (
          <button key={name} type="button" aria-pressed={n === use.plan} onClick={() => set({ plan: n })} className="ld-plan mt-3">
            <i />
            <span className="flex-1">
              <b className="block text-[14px] font-medium">{name}</b>
              <span className="text-[12px] text-ink-2">{line}</span>
            </span>
            <b className="text-[17px] font-semibold tabular-nums">{sum}</b>
          </button>
        ))}
      </div>
      <input
        className="ld-field mt-3 tabular-nums"
        inputMode="numeric"
        name={`machine-number-${copy}`}
        autoComplete="off"
        data-1p-ignore=""
        aria-label="Card number, for show only"
        placeholder="4242 4242 4242 4242"
        value={use.card}
        onChange={(e) =>
          set({
            card: e.target.value
              .replace(/\D/g, "")
              .slice(0, 16)
              .replace(/(.{4})(?=.)/g, "$1 "),
          })
        }
      />
      <button type="button" className="ld-press mt-3" disabled={use.paid === "busy" || !whole} onClick={() => go("paid")}>
        {use.paid === "busy" ? "Paying" : `Pay ${price}`}
      </button>
      <span className="mt-3 text-center text-[11.5px] text-ink-2">Only for show. Nothing is charged.</span>
    </div>
  );
}
