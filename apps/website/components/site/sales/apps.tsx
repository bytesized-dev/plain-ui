"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { ArrowLeftIcon } from "@/components/icons/arrow-left";
import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right";
import { PILL_SMALL, SIDES, TITLE } from "@/components/site/landing/look";
import { PreviewLink } from "@/components/site/preview-link";
import { useLessMotion, useSeen } from "@/components/site/seen";
import type { Picture } from "@/lib/pro";
import { THUMB_SIZE } from "@/lib/thumbs";
import { cn } from "@/lib/utils";

import { Desk, Dock } from "./desk";

export type App = {
  slug: string;
  title: string;
  line: string;
  /** Where it starts in Plain Pro. */
  live: string;
  logo: React.ReactNode;
  screens: number;
  wide: Picture;
  phone: Picture;
  /** Small pictures of some of its screens, the ones with the most on them. */
  pages: string[];
};

/** How long an app stays while nobody has picked one. */
const STAY = 4800;
/** How many colours there are (`data-tone` in app/landing.css). */
const TONES = 6;
/** "Booking app" in the middle of a sentence, and "AI assistant app" as it is. */
const inside = (title: string) => (/^[A-Z][a-z]/.test(title) ? title[0].toLowerCase() + title.slice(1) : title);

const ROUND = "grid size-10 cursor-pointer place-items-center rounded-full border border-(--on)/20 transition-colors hover:bg-(--on)/10 focus-ring [&_svg]:size-4";

/**
 * Every app of Pro on one desk: a window, and a dock to pick from. Then the screens of the one that is picked. The window goes
 * on by itself until someone picks, closes or enlarges it. The screens are further down, where nothing changes unless someone asks.
 */
export function Apps({ apps }: { apps: App[] }) {
  const [{ at, old }, setApp] = useState<{ at: number; old?: number }>({ at: 0 });
  const [picked, setPicked] = useState(false);
  const [held, setHeld] = useState(false);
  /* A closed window is in the dock, in the icon of its app. */
  const [size, setSize] = useState<"closed" | "large">();
  const [box, seen] = useSeen<HTMLDivElement>(0.4);
  const [wall, wallSeen] = useSeen<HTMLDivElement>(0.1);
  const pane = useRef<HTMLDivElement>(null);
  const still = useLessMotion();
  const app = apps[at];
  const next = (at + 1) % apps.length;
  const show = (n: number) => setApp((now) => (n === now.at ? now : { at: n, old: now.at }));
  const pick = (n: number) => {
    setPicked(true);
    show((n + apps.length) % apps.length);
  };
  const close = () => {
    const icon = box.current!.querySelectorAll<HTMLElement>(".sl-app")[at];
    const [to, from] = [icon, pane.current!].map((el) => el.getBoundingClientRect());
    pane.current!.style.setProperty("--to-x", `${to.left + to.width / 2 - from.left - from.width / 2}px`);
    pane.current!.style.setProperty("--to-y", `${to.top + to.height / 2 - from.top - from.height / 2}px`);
    setPicked(true);
    setSize("closed");
    /* What was pressed goes away, so the keyboard goes on from the icon. */
    icon.focus({ preventScroll: true });
  };
  const runs = seen && !still && !picked && !held;
  useEffect(() => {
    if (!runs) return;
    const timer = setTimeout(() => setApp({ at: next, old: at }), STAY);
    return () => clearTimeout(timer);
  }, [runs, at, next]);

  return (
    <>
      <section id="apps" aria-label="The apps" className={cn(SIDES, "mt-10 sm:mt-12")}>
        <div ref={box} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          <Desk name={size === "closed" ? "Plain Pro" : app.title} data-tone={at % TONES} data-size={size}>
            <div ref={pane} inert={size === "closed"} className="sl-window">
              <div className="sl-bar">
                <div className="sl-lights">
                  <button type="button" aria-label="Close the window" onClick={close} className="focus-ring-inset" />
                  <button type="button" aria-label="Put the window in the dock" onClick={close} className="focus-ring-inset" />
                  <button
                    type="button"
                    aria-label="Large window"
                    aria-pressed={size === "large"}
                    onClick={() => {
                      setPicked(true);
                      setSize(size ? undefined : "large");
                    }}
                    className="focus-ring-inset"
                  />
                </div>
                <span key={app.slug} className="min-w-0 animate-in truncate text-center text-[13px] font-medium text-ink-2 duration-500 fade-in motion-reduce:animate-none max-sm:sr-only">
                  {app.line}
                </span>
                <PreviewLink slug={app.slug} live={app.live} className="col-start-3 flex h-8 shrink-0 items-center gap-1 justify-self-end rounded-sm text-[13px] font-medium focus-ring">
                  Open it live
                  <ArrowUpRightIcon className="size-3.5" />
                  <span className="sr-only">: {app.title}, in a new tab</span>
                </PreviewLink>
              </div>
              <div className="sl-view">
                {apps.map((one, n) => {
                  const state = n === at ? (old === undefined ? "first" : "come") : n === old ? "old" : n === next ? "next" : undefined;
                  /* The next one is there before its turn, unseen, so its picture is ready. */
                  return (
                    state && (
                      <picture key={one.slug} data-show={state}>
                        <source media="(max-width: 639px)" srcSet={one.phone.src} width={one.phone.width} height={one.phone.height} />
                        <img
                          src={one.wide.src}
                          srcSet={one.wide.srcSet}
                          sizes="(min-width: 1248px) 1184px, 100vw"
                          width={one.wide.width}
                          height={one.wide.height}
                          alt={n === at ? `The ${inside(one.title)}` : ""}
                          fetchPriority={state === "first" ? "high" : undefined}
                          decoding={state === "first" ? "sync" : "async"}
                        />
                      </picture>
                    )
                  );
                })}
              </div>
            </div>
            <Dock
              apps={apps}
              at={at}
              open={size !== "closed"}
              onPick={(n) => {
                pick(n);
                if (size === "closed") setSize(undefined);
              }}
            />
          </Desk>
        </div>
      </section>

      <section id="screens" className={cn(SIDES, "scroll-mt-4 pt-3.5 lg:pt-4")}>
        <div ref={wall} data-tone={at % TONES} data-still={!wallSeen || undefined} className="ld-way sl-screens">
          <div className="relative z-10 flex flex-col items-start lg:w-[36%]">
            <h2 className={cn(TITLE, "font-semibold")}>
              {app.screens} screens in the {inside(app.title)}
            </h2>
            <div className="mt-6 flex items-center gap-2 lg:mt-auto">
              <Link href={`/products/${app.slug}`} className={cn(PILL_SMALL, "mr-1 border-transparent bg-(--on) text-white hover:bg-(--on)/85")}>
                See all {app.screens}
                <ArrowRightIcon className="size-4" />
              </Link>
              <button type="button" aria-label="The app before" onClick={() => pick(at - 1)} className={ROUND}>
                <ArrowLeftIcon />
              </button>
              <button type="button" aria-label="The next app" onClick={() => pick(at + 1)} className={ROUND}>
                <ArrowRightIcon />
              </button>
            </div>
          </div>
          <div key={app.slug} aria-hidden className="sl-wall">
            {[0, 1, 2].map((column) => {
              const pages = app.pages.filter((_, n) => n % 3 === column);
              return (
                <div key={column}>
                  {/* Each column is there twice, so it can go round. */}
                  {[...pages, ...pages].map((src, n) => (
                    // eslint-disable-next-line @next/next/no-img-element -- a small file already
                    <img key={n} src={src} {...THUMB_SIZE} alt="" loading="lazy" decoding="async" />
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
