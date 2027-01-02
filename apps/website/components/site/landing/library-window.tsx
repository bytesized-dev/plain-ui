"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

import { PlainMark } from "@/components/blocks/plain-mark";
import { LibraryGrid } from "@/components/site/library-grid";
import { useLessMotion, useSeen } from "@/components/site/seen";
import type { LibraryCard } from "@/lib/latest";
import { cn } from "@/lib/utils";

/** The light of the hero has reached the window, and a graphics card draws it. Without one the window stands still. */
export const Lit = createContext(false);

/** The page of a card that opens: its picture, and where the card is. */
type Opened = { src: string; srcSet?: string; from: string };

/** A phone shows one whole app at a time, because half a card says nothing there. The same width as in landing.css. */
const onPhone = () => matchMedia("(max-width: 639px)").matches;

/**
 * The library in the window of the hero, and a pointer that uses it without end: it looks down the page, goes from
 * choice to choice and opens an app. It presses the real buttons, so what comes is what the library really has. Someone
 * can press them too, and the pointer waits a moment then. For people who ask for less motion it stands still.
 * On a phone it starts with an app that is open, and goes from app to app.
 */
export function LibraryWindow({ start, first, total, saved, bar, names, room, gap }: { /** The app a phone starts with: its address in the library, and its picture. */ start: { href: string; src: string }; first: LibraryCard[]; total: number; saved: LibraryCard[]; bar: React.ReactNode; names: React.ReactNode; /** Classes of the room around the page, and of the one over the cards. */ room: string; gap: string }) {
  const lit = useContext(Lit);
  const [box, seen] = useSeen<HTMLDivElement>(0.25);
  const still = useLessMotion();
  const pointer = useRef<HTMLSpanElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState<Opened>();
  const [open, setOpen] = useState(false);
  /* Nothing has happened yet, so a phone shows the app it starts with. */
  const [fresh, setFresh] = useState(true);
  const isFresh = useRef(true);
  const begin = () => {
    isFresh.current = false;
    setFresh(false);
  };
  /* Until when somebody else has it. */
  const theirs = useRef(0);
  const running = lit && seen && !still;

  useEffect(() => {
    if (!running) return;
    const hand = pointer.current!;
    const page = view.current!;
    let timer: ReturnType<typeof setTimeout>;
    /* Once this is over no wait ends any more, so nothing after it runs. */
    const wait = (ms: number) => new Promise<void>((done) => (timer = setTimeout(done, ms)));
    const shown = (one: Element) => one.getClientRects().length > 0;
    const move = async (to: Element, x = 0.5, y = 0.6, ms = 760) => {
      const own = to.getBoundingClientRect();
      const all = page.getBoundingClientRect();
      hand.style.transitionDuration = `${ms}ms, 300ms`;
      hand.style.translate = `${own.left - all.left + own.width * x}px ${own.top - all.top + own.height * y}px`;
      await wait(ms + 70);
    };
    const press = async () => {
      hand.dataset.press = "";
      await wait(120);
      delete hand.dataset.press;
    };
    const scroll = async (to: number) => {
      while (performance.now() < theirs.current) await wait(300);
      sheet.current!.style.translate = `0 ${-to}px`;
      await wait(1250);
    };
    const pick = async (label: string) => {
      while (performance.now() < theirs.current) await wait(300);
      const button = [...sheet.current!.querySelectorAll<HTMLButtonElement>("button[aria-pressed]")].find((one) => one.textContent === label);
      /* A phone has some of them in a menu. */
      if (!button || !shown(button)) return;
      await move(button);
      await press();
      /* Someone else was faster. */
      if (performance.now() < theirs.current) return;
      button.click();
      await wait(1150);
    };
    const placeOf = (picture: Element) => {
      const own = picture.getBoundingClientRect();
      const all = page.getBoundingClientRect();
      return `translate(${own.left - all.left}px, ${own.top - all.top}px) scale(${own.width / all.width})`;
    };
    const visit = async (n: number) => {
      const card = sheet.current!.querySelectorAll("[data-item-box]")[n];
      const picture = card && [...card.querySelectorAll("img")].find(shown);
      if (!picture) return;
      await move(card, 0.52, 0.55);
      await press();
      const from = placeOf(picture);
      /* A phone has a picture of its own, of the page at phone size. */
      if (!onPhone()) setOpened({ src: picture.src, srcSet: picture.srcset, from });
      else setOpened({ src: card.parentElement!.querySelector(`a[href="${start.href}"]`) ? start.src : picture.currentSrc, from });
      await wait(60);
      setOpen(true);
      await wait(900);
      await move(page, 0.7, 0.44, 1300);
      await wait(700);
      setOpen(false);
      await wait(760);
    };
    /* The app a phone starts with goes back to its card. */
    const leave = async () => {
      await wait(2600);
      if (!isFresh.current) return;
      const picture = [...sheet.current!.querySelectorAll(`li:has(a[href="${start.href}"]) img`)].find(shown);
      if (picture) {
        setOpened({ src: start.src, from: placeOf(picture) });
        setOpen(true);
      }
      begin();
      await wait(60);
      setOpen(false);
      await wait(900);
    };
    const look = async (label: string, n: number) => {
      /* Also where nothing can be pressed, such as a page that someone left. Without it the loop would never let go. */
      await wait(300);
      await pick(label);
      while (performance.now() < theirs.current) await wait(300);
      await visit(n);
    };
    void (async () => {
      setOpen(false);
      if (isFresh.current && onPhone()) await leave();
      /* A phone that is turned later goes on with the library. */
      begin();
      await wait(700);
      hand.dataset.on = "";
      for (;;) {
        if (onPhone()) {
          /* It was further down while the phone was on its side. */
          sheet.current!.style.translate = "";
          await look("Screens", 0);
          await look("Screens", 1);
          await look("Latest", 1);
          await look("Latest", 0);
          continue;
        }
        await move(page, 0.62, 0.62, 900);
        await scroll(430);
        await wait(500);
        await scroll(940);
        await wait(500);
        await scroll(0);
        await pick("Products");
        await visit(1);
        await pick("Screens");
        await scroll(430);
        await wait(400);
        await scroll(0);
        await pick("Blocks");
        await scroll(430);
        await wait(400);
        await scroll(0);
        await pick("Saved");
        await wait(700);
        await pick("Latest");
      }
    })();
    return () => {
      clearTimeout(timer);
      delete hand.dataset.on;
      delete hand.dataset.press;
    };
  }, [running, start.href, start.src]);

  return (
    <div ref={box} className="flex min-h-0 flex-1 flex-col">
      <div aria-hidden className="relative flex h-10 shrink-0 items-center justify-center border-b border-line bg-canvas px-4">
        <span className="ld-lights absolute left-4 flex gap-2">
          <i />
          <i />
          <i />
        </span>
        <span className="flex h-6 w-[min(300px,56%)] items-center justify-center gap-1.5 rounded-[7px] bg-ink/6 text-[11.5px] text-ink-2">
          <PlainMark className="size-3" /> plainui.dev
        </span>
      </div>
      <div
        ref={view}
        role="group"
        aria-label="A look into the library"
        className="ld-loop relative min-h-0 flex-1 overflow-hidden bg-page text-ink"
        data-open={open || undefined}
        data-fresh={fresh || undefined}
        /* Someone who wants to use the library gets it at once. */
        onFocusCapture={begin}
        onClickCapture={(e) => {
          if (!e.nativeEvent.isTrusted) return;
          theirs.current = performance.now() + 7000;
          begin();
        }}
      >
        <div className="ld-real">
          <div ref={sheet} className="ld-real-page">
            <div inert aria-hidden>{bar}</div>
            <div className={room}>
              <div inert aria-hidden>{names}</div>
              <div className={cn(gap)}>
                <LibraryGrid first={first} total={total} sample={saved} />
              </div>
            </div>
          </div>
        </div>
        {/* The app that opens out of its card. */}
        <div aria-hidden className="ld-opened" style={opened && ({ "--from": opened.from } as React.CSSProperties)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the picture of the card, in its largest size */}
          {opened ? <img src={opened.src} srcSet={opened.srcSet} sizes="1184px" alt="" className="block h-auto w-full" /> : <img src={start.src} alt="" loading="lazy" className="block h-auto w-full sm:hidden" />}
        </div>
        <span ref={pointer} aria-hidden className="ld-pointer">
          <svg viewBox="0 0 24 24">
            <path d="M5 3.2 19.2 10a.9.9 0 0 1-.1 1.7l-5.6 1.7a2 2 0 0 0-1.3 1.3l-1.7 5.5a.9.9 0 0 1-1.7.1L3.8 4.4A.9.9 0 0 1 5 3.2Z" />
          </svg>
        </span>
      </div>
    </div>
  );
}
