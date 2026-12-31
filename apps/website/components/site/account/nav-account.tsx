"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";

import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { useCallOff, useOnDemand } from "@/components/site/on-demand";
import { Button } from "@/components/ui/button";
import { ACCOUNTS_ON } from "@/lib/accounts";
import { cn } from "@/lib/utils";

import { faceNow, HeaderFace, isFresh, keepFace, keepImage, useFace } from "./face";
import { showWho, type Who } from "./member";
import { accountOnce, join, onJoin, useWho, whoNow, type Join } from "./who";

const loadMenu = () => import("./me-menu").then((m) => m.MeMenu);
const loadSheet = () => import("./me-sheet").then((m) => m.MeSheet);
const loadWindow = () => import("./join-window").then((m) => m.JoinWindow);

/** Safari does not focus a button that is pressed, and closing gives the focus back to it. */
const focusOn = (e: React.MouseEvent<HTMLElement>) => e.currentTarget.focus();

/* Where the menu is a sheet from the bottom. A menu under the picture would cover most of so narrow a window. */
const PHONE = "(max-width: 639px)";
const onPhone = (tell: () => void) => {
  const query = window.matchMedia?.(PHONE);
  query?.addEventListener("change", tell);
  return () => query?.removeEventListener("change", tell);
};
const usePhone = () => useSyncExternalStore(onPhone, () => window.matchMedia?.(PHONE).matches ?? false, () => false);

/**
 * The picture, and beside it Unlock Pro with an arrow. The picture and the arrow open the same menu. Pointing at one
 * with a mouse opens it too, and leaving closes that again. On a phone it is a sheet, which only a press opens. Where Unlock Pro has no room (`className`), or nobody needs it, there is only the picture.
 */
function Me({ who, className }: { who: Who; className?: string }) {
  /* "over" closes when the mouse leaves. "press" stays until it is closed. */
  const [open, setOpen] = useState<false | "over" | "press">(false);
  const close = useCallback(() => setOpen(false), []);
  const phone = usePhone();
  const [Menu, wantMenu] = useOnDemand(loadMenu, close);
  const [Sheet, wantSheet] = useOnDemand(loadSheet, close);
  const want = phone ? wantSheet : wantMenu;
  useCallOff(open !== false && !(phone ? Sheet : Menu), close);
  /* A window that turns narrow or wide starts over: the other one may not be here yet. */
  const [was, setWas] = useState(phone);
  if (was !== phone) {
    setWas(phone);
    setOpen(false);
  }
  const both = useRef<HTMLDivElement>(null);
  /* The one that opened it. It gets the focus back. */
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();
  const face = useFace();
  useEffect(() => {
    if (who === "visitor" || who === "in") return;
    /* The answer brings the face. Only a browser that hasn't got it yet, or has an old one, has to ask. */
    if (face && isFresh(face)) void keepImage();
    else void accountOnce();
  }, [face, who]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const stay = () => clearTimeout(timer.current);
  const leave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    /* Long enough to cross the gap between the button and the menu. */
    timer.current = setTimeout(() => setOpen((was) => (was === "over" ? false : was)), 200);
  };
  const press = (e: React.SyntheticEvent<HTMLButtonElement>) => {
    clearTimeout(timer.current);
    button.current = e.currentTarget;
    want();
    setOpen("press");
  };
  const opens = {
    type: "button",
    "aria-haspopup": phone ? "dialog" : "menu",
    "aria-expanded": open !== false,
    onFocus: want,
    onPointerEnter: (e: React.PointerEvent<HTMLButtonElement>) => {
      want();
      if (phone || e.pointerType !== "mouse") return;
      const at = e.currentTarget;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        button.current = at;
        setOpen((was) => was || "over");
      }, 80);
    },
    onPointerLeave: leave,
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (phone || e.pointerType !== "mouse" || e.button !== 0 || e.ctrlKey) return;
      clearTimeout(timer.current);
      button.current = e.currentTarget;
      want();
      setOpen((was) => was || "over");
    },
    /* The menu has the focus while it is open, and a press here doesn't take it away. */
    onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
    /* A press on what the mouse has just opened keeps it open. */
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => (open === "press" ? close() : press(e)),
    onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key !== "ArrowDown") return;
      e.preventDefault();
      press(e);
    },
  } as const;
  return (
    <div ref={both} className="relative flex shrink-0 items-center gap-2 visitor:hidden">
      <Button {...opens} id={id} variant="secondary" size="icon" aria-label="Your account" data-beam-from="" className="relative overflow-hidden">
        <HeaderFace face={face} />
      </Button>
      {ACCOUNTS_ON && (
        <div className={cn("flex not-free:hidden", className)}>
          {/* Two halves of one shape, so neither shrinks away from the other when it is pressed. */}
          <Button asChild className="rounded-e-none pe-3 active:scale-100 focus-visible:z-10">
            <Link href="/pricing">Unlock Pro</Link>
          </Button>
          <Button {...opens} size="icon" aria-label="Account menu" className="w-9 rounded-s-none border-s border-s-page/20 pe-0.5 active:scale-100 focus-visible:z-10">
            <ChevronDownIcon play="none" className={cn("size-3.5 transition-transform duration-(--motion-base) ease-plain motion-reduce:transition-none", open && "-rotate-180")} />
          </Button>
        </div>
      )}
      {/* The menu goes with the person, so the next one never sees the name in it. */}
      {phone
        ? Sheet && who !== "visitor" && <Sheet pro={who === "pro"} free={who === "free"} open={open} onClose={close} button={button} />
        : Menu && who !== "visitor" && <Menu pro={who === "pro"} free={who === "free"} open={open} onClose={close} button={button} buttons={both} labelledBy={id} onPointerEnter={stay} onPointerLeave={leave} />}
    </div>
  );
}

/** The window to join. Any part of the page can ask for it with join() from who.ts. */
function Joining() {
  const [what, setWhat] = useState<Join | null>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const [Window, want] = useOnDemand(loadWindow, close);
  useCallOff(open && !Window, close);
  useEffect(
    () =>
      onJoin((asked) => {
        want();
        setWhat(asked);
        setOpen(true);
      }),
    [want],
  );
  return Window && what ? <Window open={open} onOpenChange={setOpen} what={what} /> : null;
}

/**
 * The end of the header: `children` for a visitor while accounts are off, then Join free, or the
 * picture and Unlock Pro. Someone who has Pro has only the picture.
 * A page is a file for everyone, so it has all of them. What MEMBER_SCRIPT put on <html> shows the right ones
 * from the first paint, and nobody who is signed in sees Join free first.
 */
export function NavAccount({ className, children }: { className?: string; children: React.ReactNode }) {
  const who = useWho();
  const face = useFace();
  useLayoutEffect(() => {
    /* The first `who` and `face` are always a visitor's, because the page is a file. So this asks again. */
    if (whoNow() === "visitor" && faceNow()) keepFace(null);
    showWho(faceNow());
  }, [who, face]);
  return (
    <>
      {ACCOUNTS_ON ? (
        <Button
          className="member:hidden"
          /* The beam of the landing page starts here, or at the picture. */
          data-beam-from=""
          onClick={(e) => {
            focusOn(e);
            join({ wish: { next: window.location.pathname + window.location.search } });
          }}
        >
          Join free
        </Button>
      ) : (
        <div className="contents member:hidden">{children}</div>
      )}
      <Me who={who} className={className} />
      <Joining />
    </>
  );
}
