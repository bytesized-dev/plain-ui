"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { pinMode, type Mode } from "@/lib/site-look";

import { useLook } from "./look";

/** What a view tells the window around it: what it shows now, and in which mode. */
export type Shown = { name: string; title: string; mode: Mode };

/** The name of a frame that shows one screen after the other in a page (live-frames.ts). In the bar over a whole window a screen is on its own. */
export const LIVE = "live";
const isLive = () => typeof window !== "undefined" && window.parent !== window && window.name === LIVE;
const say = (what: object) => window.parent.postMessage(what, location.origin);

/* A screen that puts the cursor in its first field would take the keyboard from the page around it. So it can't until someone uses it. */
if (isLive()) {
  let used = false;
  for (const press of ["pointerdown", "keydown", "click"]) addEventListener(press, () => (used = true), true);
  const focus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (options) {
    if (used) focus.call(this, options);
  };
}

/** The address of this view as the page around it asks for it, which has no mode in it. */
function here() {
  const query = new URLSearchParams(location.search);
  query.delete("mode");
  return `${location.pathname}${query.size ? `?${query}` : ""}`;
}

/** True while the view is drawn. */
let drawn = false;

/**
 * On a view, for the window that holds it (try-window.tsx, live-frames.ts). A link in one screen opens the next in
 * the same frame, so the bar over it hears which one is on show. The other way, the window can change
 * the mode of the frame, or ask for another screen, without loading it again.
 */
export function ViewTalk({ name, title }: Omit<Shown, "mode">) {
  const { mode } = useLook();
  const router = useRouter();

  useEffect(() => {
    if (window.parent !== window) say({ shown: { name, title, mode } satisfies Shown });
  }, [name, title, mode]);

  /* In the window over a list, a wheel at the end of the screen goes on in the page around it. Alone or in /try it stops there. */
  useEffect(() => {
    let around = "";
    try {
      around = window.parent === window ? "" : window.parent.location.pathname;
    } catch {}
    document.documentElement.toggleAttribute("data-passes-scroll", around !== "" && !around.startsWith("/try/"));
  }, []);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== window.parent) return;
      const { open, mode } = e.data ?? {};
      if (mode === "light" || mode === "dark") pinMode(mode);
      if (typeof open !== "string" || !/^\/view\/[\w-]+(\?|$)/.test(open)) return;
      if (open !== here()) router.replace(open);
      else if (drawn) say({ drawn: open });
    };
    /* Escape that nothing in the screen had a use for is for the dialog around it. */
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && !e.defaultPrevented && say({ key: "Escape" });
    window.addEventListener("message", onMessage);
    if (isLive()) window.addEventListener("keydown", onKeyDown);
    if (window.parent !== window) say({ hello: true });
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [router]);

  return null;
}

/** Beside what a view shows, so it says that this is drawn and can be used. The place around it is empty until then. */
export function ViewReady() {
  useEffect(() => {
    if (window.parent === window) return;
    const done = setTimeout(() => {
      drawn = true;
      say({ drawn: here() });
    });
    return () => {
      drawn = false;
      clearTimeout(done);
    };
  }, []);

  return null;
}
