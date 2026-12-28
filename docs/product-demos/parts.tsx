"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/* What the demos of the products share. */

export const nothing = () => {};
export const soon = () => new Promise<void>((done) => setTimeout(done, 700));
/** An api with only the calls a page needs to show itself. Any other one takes a moment and keeps nothing, so every button can be pressed. */
export const quiet = <Api extends object>(calls: Partial<Api>) => new Proxy(calls as Api, { get: (api, name) => Reflect.get(api, name) ?? (name === "then" ? undefined : soon) });
export const FORM = { onEmail: async () => ({ known: true }), onSignIn: soon, onSignUp: soon, onCode: soon, onResend: soon, onForgot: soon, onReset: soon };

export function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2.5">{children}</div>;
}

/** Keeps a value for a part that doesn't keep its own. */
export function Kept<T>({ start, children }: { start: T; children: (value: T, set: (value: T) => void) => React.ReactNode }) {
  const [value, set] = React.useState(start);
  return children(value, set);
}

/** A button of the product that opens what is under it. */
export function opens(Button: React.ComponentType<{ onClick: () => void; children: React.ReactNode }>) {
  return function Opens({ label, children }: { label: string; children: (open: boolean, set: (open: boolean) => void) => React.ReactNode }) {
    const [open, setOpen] = React.useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>{label}</Button>
        {children(open, setOpen)}
      </>
    );
  };
}

/** A screen fills the window, so here it stands in a box of its own that can't be used. The app is where to try it. */
export function still(className?: string) {
  return function Still({ children }: { children: React.ReactNode }) {
    return (
      <div inert aria-hidden data-still className="relative h-[430px] w-full overflow-hidden">
        <div className={cn("absolute start-0 top-0 h-[860px] w-[200%] origin-top-left scale-50 overflow-hidden bg-page", className)}>{children}</div>
      </div>
    );
  };
}
