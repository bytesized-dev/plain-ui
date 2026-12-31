"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";

import { useProClosed } from "@/components/docs/pro-open";
import { frameFor, type Heard } from "@/components/site/live-frames";
import { drawnAt } from "@/lib/gradients";
import { cn } from "@/lib/utils";

import { learn, lose, useEditor } from "./editor";
import { PRO_GRADIENT } from "./pro-address";

/** The card has grown into its view by then. A frame that starts before that would make the movement stop for a moment. */
const GROWN = 560;

/**
 * The live gradient over its picture. It comes in once it is drawn, at the moment the picture was taken, so nothing jumps.
 * Where the demos are closed or don't answer, the picture stays and nothing says that something is missing.
 */
export function ProLive({ name, leaving, onHere }: { name: string; leaving: boolean; /** It runs, or no longer does. */ onHere: (here: boolean) => void }) {
  const place = useRef<HTMLDivElement>(null);
  const { look, speed, known } = useEditor(name);
  const closed = useProClosed();
  const [drawn, setDrawn] = useState(false);
  const frame = frameFor(true);

  const { surface, ...rest } = look;
  /* What it has by itself is not said again. Without a look the demos answer with it. */
  const asked = JSON.stringify({ name, look: !known ? undefined : surface === "own" ? rest : { ...rest, surface, drawnAt: drawnAt(surface) ?? 0 }, speed: leaving ? 0 : speed });
  /* The frame can be there already, warmed by the card. Before its place is here nobody hears its answer. */
  const ask = useEffectEvent(() => frame.in(place.current) && frame.say({ gradient: JSON.parse(asked) }));
  const heard = useEffectEvent((data: Heard) => {
    if (data.gradients) {
      learn(data.gradients);
      ask();
    }
    if (data.gradient === name) {
      setDrawn(true);
      learn();
      onHere(true);
    }
  });

  const away = useEffectEvent(() => {
    setDrawn(false);
    onHere(false);
  });

  useEffect(() => {
    if (closed) return lose();
    const el = place.current!;
    let hide = () => {};
    const size = () => {
      if (frame.now().failed) {
        away();
        return lose();
      }
      const own = frame.in(el);
      if (!own) return;
      own.title = "";
      own.tabIndex = -1;
      own.style.cssText = "display:block;border:0;width:100%;height:100%;pointer-events:none";
    };
    const start = setTimeout(() => {
      hide = frame.show(el, PRO_GRADIENT, size, heard);
      size();
      ask();
    }, el.closest("[data-item-view=open]") ? GROWN : 0);
    return () => {
      clearTimeout(start);
      away();
      frame.say({ gradient: null });
      /* Every live preview of Pro is in this one frame, and the others need the keyboard. */
      frame.in(el)?.removeAttribute("tabindex");
      hide();
    };
  }, [frame, closed]);
  useLayoutEffect(() => ask(), [asked]);

  /* On its way back it is the picture of its card again. */
  return <div ref={place} aria-hidden className={cn("pointer-events-none absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none", (!drawn || leaving) && "opacity-0", leaving && "duration-150")} />;
}
