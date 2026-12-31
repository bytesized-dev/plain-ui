"use client";

import { useEffect, useRef, useState } from "react";

import { CardStage, NearDemo } from "@/components/docs/near";
import { Button } from "@/components/ui/button";
import { Gradient } from "@/components/ui/gradient";
import { Skeleton } from "@/components/ui/skeleton";
import { FREE_GRADIENTS } from "@/lib/gradients";
import { partWidth } from "@/lib/page-size";
import type { Pictures } from "@/lib/pro";
import { cn } from "@/lib/utils";

import { LivePart } from "./live-part";
import { PartGround, ProPicture } from "./pro-picture";

/** The surface every component stands on in the list. All in one group are one shape, so names line up and nothing moves as they load. */
export const PREVIEW = "relative aspect-[4/3] w-full overflow-hidden rounded-card bg-canvas dark:bg-surface";
const BOX = cn(PREVIEW, "[content-visibility:auto] after:pointer-events-none after:absolute after:inset-0 after:z-1 after:rounded-[inherit] after:border after:border-transparent after:transition-colors group-hover:after:border-line-strong group-has-[a:active]:opacity-85");
/* The animated ones are taller than they are wide, so their group has squares. */
const boxOf = (tall?: boolean) => cn(BOX, tall && "aspect-square");

/* The room around a component, both sides together. */
const ROOM = 32;
/* Smaller than this its words can't be read, so from here it is cut off and fades instead. */
const SMALLEST = 0.75;
/* Tables and code make no sense in the width of a card, so they are laid out wider. */
const WIDE = new Set(["table", "data-table", "data-grid", "code-editor", "log-view", "diff-view", "sidebar", "resizable"]);
const WIDE_AT = 480;

/* A demo with every variant is a lot to take in at this size. These cards show a few, and the view has the demo. */
export const CURATED: Record<string, React.ReactNode> = {
  button: (
    <div className="flex max-w-[260px] flex-wrap items-center justify-center gap-2.5">
      <Button>Default</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Destructive</Button>
    </div>
  ),
  gradient: <Gradient {...FREE_GRADIENTS[0].look} speed={0} className="aspect-[16/10] w-full max-w-[320px] rounded-(--card-radius)" />,
};

/**
 * A component on its card, as large as it is wherever it fits and drawn a little smaller where it does not,
 * never larger. It is to look at: a press opens the card, which takes this same node into the view.
 */
export function ComponentPreview({ name, now, tall }: { name: string; /** Drawn on the server, for the cards people see first. */ now?: boolean; tall?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(now);

  useEffect(() => {
    const room = stage.current!;
    const box = room.closest<HTMLElement>("[data-item-box]")!;
    const thing = room.firstElementChild as HTMLElement;
    const fit = () => {
      /* It is in the view for now, and comes back as it left. */
      if (thing.parentElement !== room || !thing.offsetHeight || !box.clientWidth) return;
      const width = box.clientWidth - ROOM;
      const height = box.clientHeight - ROOM;
      room.style.width = `${WIDE.has(name) ? Math.max(WIDE_AT, width) : width}px`;
      const wide = Math.max(thing.scrollWidth, ...Array.from(thing.children, (child) => (child as HTMLElement).offsetWidth));
      const scale = Math.max(SMALLEST, Math.min(1, width / wide, height / thing.offsetHeight));
      /* What is cut off starts at the start, and fades at the other end. */
      const cutX = wide * scale > width + 1;
      const cutY = thing.offsetHeight * scale > height + 1;
      Object.assign(room.style, {
        scale: String(scale),
        left: cutX ? `${ROOM / 2}px` : "",
        top: cutY ? `${ROOM / 2}px` : "",
        translate: `${cutX ? 0 : -50}% ${cutY ? 0 : -50}%`,
        transformOrigin: `${cutX ? "left" : "center"} ${cutY ? "top" : "center"}`,
      });
      room.parentElement!.style.maskImage = cutX ? "linear-gradient(to right, black 80%, transparent 97%)" : cutY ? "linear-gradient(to bottom, black 75%, transparent 97%)" : "";
      setDrawn(true);
    };
    /* A fit changes a size that is watched, so it waits for the next frame. Safari reports that loop as an error. */
    let frame = 0;
    const sizes = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    });
    sizes.observe(box);
    sizes.observe(thing);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
    };
  }, [name]);

  return (
    <div data-item-box className={boxOf(tall)}>
      <CardStage className="absolute inset-0">
        <div ref={stage} inert data-preview className={cn("absolute top-1/2 left-1/2 w-[calc(100%-2rem)] -translate-1/2", !drawn && "opacity-0")}>
          <div data-item-thing className="grid w-full grid-cols-1 place-items-center">
            {CURATED[name] ?? <NearDemo name={name} now={now} />}
          </div>
        </div>
      </CardStage>
      {!drawn && <Skeleton className="absolute inset-0 rounded-[inherit]" />}
    </div>
  );
}

/** One of Pro or of a product: its picture at its own shape, which runs while someone is on the card. */
export function ProPreview({ name, title, pictures, tall }: { name: string; title: string; pictures: Pictures; tall?: boolean }) {
  const size = pictures.light;
  return (
    <div data-item-box className={boxOf(tall)}>
      <div data-item-thing className="absolute inset-0">
        {size && (
          <LivePart live={`/view/${name}`} size={size} title={title} ground={!size.room && <PartGround pictures={pictures} sizes="420px" />} className="absolute inset-0 [container-type:size]">
            <span className="absolute inset-0 grid place-items-center">
              {/* As large as it will be when it runs, with the same room around it (live-part.tsx). */}
              <span className="relative block" style={{ aspectRatio: `${size.width} / ${size.height}`, width: partWidth(size) }}>
                <ProPicture pictures={pictures} sizes="420px" alt="" className={cn("absolute inset-0 size-full object-contain", /* The box it was cut out of can leave a thin line on the edge. */ !size.room && "[clip-path:inset(3px_round_14px)]")} />
              </span>
            </span>
          </LivePart>
        )}
      </div>
    </div>
  );
}
