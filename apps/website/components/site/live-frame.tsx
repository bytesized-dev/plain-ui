"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { frameFor, type DemoMenu, type LiveItem, type Shown } from "./live-frames";
import { useLook } from "./look";

export { warm, type LiveItem } from "./live-frames";

export type LiveFrameProps = {
  item: LiveItem;
  title: string;
  width?: number | ((box: { width: number; height: number }) => number | undefined);
  /** Each time what was asked for is drawn and can be used. */
  onReady?: (live: string) => void;
  /** It did not load, and says so in its box. */
  onFailed?: (live: string) => void;
  /** How tall a part is. */
  onHeight?: (height: number) => void;
  /** The menu of a demo, when what runs has one, and what picks from it. */
  onMenu?: (menu: DemoMenu | undefined, pick: (value: string) => void) => void;
  className?: string;
};

/**
 * Something that runs, in the box around it. Until it can be used the box is empty, in the colour of the page.
 * Keep it mounted without a key when `item` changes: the frame stays, and only what is in it is new.
 *
 * `width` is how wide the page in it is at least. It is made smaller to fit, and in a larger box the page gets wider.
 * Without a width it is as wide as the box. A box with no height of its own gets it from `onHeight`.
 */
export function LiveFrame({ item, title, width, onReady, onFailed, onHeight, onMenu, className }: LiveFrameProps) {
  const place = useRef<HTMLDivElement>(null);
  const frame = frameFor(item.pro);
  const [shown, setShown] = useState<Shown>({ drawn: false, failed: false, height: 0 });
  const [box, setBox] = useState({ width: 0, height: 0 });
  const site = useLook().mode;
  /* A frame goes from one thing to the next, so it is always told the mode. */
  const mode = item.mode ?? site;
  const { live, pro, part, outside } = item;

  const start = useEffectEvent((el: HTMLElement) => frame.show(el, { live, pro, part, mode, outside }, () => setShown(frame.now())));
  useLayoutEffect(() => start(place.current!), [frame]);
  useLayoutEffect(() => frame.next(place.current!, { live, pro, part, mode, outside }), [frame, live, pro, part, mode, outside]);

  useLayoutEffect(() => {
    /* At once, so what runs has its new size in the same frame as its box. A preview that grows to the whole window would show an empty edge. */
    const watch = new ResizeObserver(([{ contentRect }]) => flushSync(() => setBox({ width: contentRect.width, height: contentRect.height })));
    watch.observe(place.current!);
    return () => watch.disconnect();
  }, []);

  const wide = Math.max((typeof width === "function" ? width(box) : width) ?? 0, box.width);
  const scale = box.width / wide || 1;
  useLayoutEffect(() => {
    const own = frame.in(place.current);
    if (!own || !box.width) return;
    own.title = title;
    own.style.cssText = `display:block;border:0;transform-origin:0 0;width:${wide}px;height:${box.height / scale}px;transform:scale(${scale})`;
  });

  const { drawn, failed, height, menu } = shown;
  /* When the item changes, `drawn` is still the one of the item before for a moment. The frame knows. */
  const ready = useEffectEvent(() => frame.now().drawn && onReady?.(live));
  useEffect(() => {
    if (drawn) ready();
  }, [drawn, live]);
  const broke = useEffectEvent(() => frame.now().failed && onFailed?.(live));
  useEffect(() => {
    if (failed) broke();
  }, [failed, live]);
  const offered = useEffectEvent(() => onMenu?.(frame.now().menu, (value) => frame.pick(value)));
  useEffect(() => offered(), [menu]);
  const grown = useEffectEvent((height: number) => onHeight?.(height));
  useEffect(() => {
    if (height) grown(height);
  }, [height]);

  return (
    <div className={cn(mode, "relative size-full overflow-hidden bg-page", className)} data-ready={drawn || undefined} aria-busy={!drawn && !failed}>
      {/* The one before stays for a moment, so the next one takes its place without an empty box between them. */}
      <div ref={place} className={cn("absolute inset-0 transition-opacity motion-reduce:transition-none", drawn ? "duration-(--motion-fast)" : "pointer-events-none opacity-0 delay-200 duration-0")} />
      {!drawn && !failed && <Spinner className="pointer-events-none absolute inset-0 m-auto size-5 text-ink-3" />}
      {failed && !drawn && (
        <div role="alert" className="absolute inset-0 grid place-content-center justify-items-center gap-3 p-6 text-center text-[14px] text-ink-2">
          The preview did not load.
          <Button variant="secondary" size="sm" onClick={() => frame.again()}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
