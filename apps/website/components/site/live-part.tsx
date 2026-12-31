"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import { useProClosed, useProOpen, withMode } from "@/components/docs/pro-open";
import { withRoom } from "@/lib/page-size";
import { PRO_LOCAL, PRO_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

import { useLook } from "./look";
import { lookOf } from "./look-of";
import { saves } from "./near";

/* How long someone is on a card before its part runs, so passing over a row starts nothing. */
const REST = 180;

type Props = {
  /** Where the part runs in Plain Pro, such as /view/loft-chips. */
  live: string;
  /** How large it is when it runs. */
  size: { width: number; height: number; room?: boolean };
  title: string;
  className?: string;
  /** What is behind it, also while it runs. */
  ground?: React.ReactNode;
  /** Its picture, for when nothing can run. */
  children: React.ReactNode;
};

/**
 * The picture of a component of Pro, which runs only while the mouse or the keyboard is on its card. It is
 * to look at there: a press opens the card, and the view is where it is used.
 */
export function LivePart({ live, size, title, ground, className, children }: Props) {
  const box = useRef<HTMLSpanElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [active, setActive] = useState(false);
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const [tall, setTall] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const [broken, setBroken] = useState(false);
  const closed = useProClosed();
  const open = useProOpen();
  const { mode } = useLook();
  const still = !PRO_URL || PRO_LOCAL || closed || broken || (open === false && !drawn);
  const runs = !still && active;

  useEffect(() => {
    const el = box.current!;
    const sized = new ResizeObserver(([{ contentRect }]) => setRoom({ width: contentRect.width, height: contentRect.height }));
    sized.observe(el);
    return () => sized.disconnect();
  }, []);

  useEffect(() => {
    const card = box.current!.closest<HTMLElement>("[data-item]");
    if (!card) return;
    let soon = 0;
    const on = () => {
      clearTimeout(soon);
      if (!saves() && !matchMedia("(prefers-reduced-motion: reduce)").matches) soon = window.setTimeout(() => setActive(true), REST);
    };
    const off = () => {
      clearTimeout(soon);
      setActive(false);
    };
    const enter = (event: PointerEvent) => event.pointerType === "mouse" && on();
    const focus = (event: FocusEvent) => (event.target as Element).matches(":focus-visible") && on();
    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointerleave", off);
    card.addEventListener("focusin", focus);
    card.addEventListener("focusout", off);
    return () => {
      clearTimeout(soon);
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointerleave", off);
      card.removeEventListener("focusin", focus);
      card.removeEventListener("focusout", off);
    };
  }, []);

  /* The mode it starts in. Later ones are told to the frame, so it doesn't load again. */
  const [src, setSrc] = useState("");
  if (runs && !src && mode) setSrc(`${PRO_URL}${withMode(live, mode)}`);
  if (!runs && (src || drawn)) {
    setSrc("");
    setDrawn(false);
    setTall(0);
  }

  const ask = useEffectEvent(() => frame.current?.contentWindow?.postMessage({ open: live, mode, look: lookOf(box.current!) }, new URL(src).origin));
  useEffect(() => {
    if (!src) return;
    const origin = new URL(src).origin;
    const late = setTimeout(() => setBroken(true), 25_000);
    const onMessage = ({ source, origin: from, data }: MessageEvent) => {
      if (source !== frame.current?.contentWindow || from !== origin || !data) return;
      if (typeof data.height === "number") setTall(Math.min(1200, Math.ceil(data.height)));
      if (data.failed) setBroken(true);
      /* It can hear, or it was drawn before it had the colours of this page. */
      if (data.hello) ask();
      if (data.drawn && data.dressed !== false) {
        clearTimeout(late);
        setDrawn(true);
      }
    };
    window.addEventListener("message", onMessage);
    return () => {
      clearTimeout(late);
      window.removeEventListener("message", onMessage);
    };
  }, [src]);

  useEffect(() => {
    if (drawn && src) ask();
  }, [drawn, src, live, mode]);

  const whole = withRoom(size);
  const width = whole.width;
  const height = Math.max(tall, whole.height);
  const scale = Math.min(1, room.width / width, room.height / height);
  const shows = drawn && !still;

  return (
    <span ref={box} inert className={cn("pointer-events-none relative block overflow-hidden bg-canvas dark:bg-surface", className)}>
      {ground}
      {/* It stays until what runs is all there, so there is no empty moment. The view opens with it too. */}
      <span className={cn(shows && "opacity-0 transition-opacity delay-(--motion-base) duration-0")}>{children}</span>
      {src && (
        <iframe
          ref={frame}
          src={src}
          title={title}
          tabIndex={-1}
          scrolling="no"
          className={cn("absolute top-1/2 left-1/2 max-w-none border-0 transition-opacity duration-(--motion-base) motion-reduce:transition-none", !drawn && "opacity-0")}
          style={{ width, height, transform: `translate(-50%, -50%) scale(${scale})`, clipPath: "inset(2px)" }}
        />
      )}
    </span>
  );
}
