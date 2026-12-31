"use client";

import { useEffect, useRef, useState } from "react";

import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { EyeIcon } from "@/components/icons/eye";
import { CardStage, NearDemo } from "@/components/docs/near";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { later } from "@/lib/later";
import type { Pictures } from "@/lib/pro";
import { cn } from "@/lib/utils";

import { LivePart } from "./live-part";
import { PictureGround, ProPicture } from "./pro-picture";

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

/* A demo with every variant is a lot to take in at the size of a card, so these have a card of their own. The view has the demo. */
const CURATED: Record<string, React.ReactNode> = {
  button: (
    <div className="flex flex-col items-center gap-3">
      <div className="flex gap-2.5">
        <Button size="lg" className="px-5">
          Get started <ArrowRightIcon />
        </Button>
        <Button size="lg" variant="secondary" className="px-5">
          <EyeIcon /> View preview
        </Button>
      </div>
      <div className="flex gap-1.5">
        <Button variant="outline">All icons</Button>
        <Button variant="ghost">Not now</Button>
        <Button variant="destructive">Sign out</Button>
      </div>
    </div>
  ),
};
/* What opens would show only its button, so its card has it drawn open. A gradient fills its card. */
const OPENS = ["dialog", "alert-dialog", "sheet", "drawer", "popover", "dropdown-menu", "context-menu", "menubar", "navigation-menu", "tooltip", "toast", "hover-card", "gradient"] as const;
export type OpenCard = (typeof OPENS)[number];
const opens = (name: string): name is OpenCard => (OPENS as readonly string[]).includes(name);
const OpenCard = later(() => import("./component-cards"));

/** Its card shows something else than its demo. */
export const hasOwnCard = (name: string) => name in CURATED || opens(name);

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
            {opens(name) ? <OpenCard name={name} /> : (CURATED[name] ?? <NearDemo name={name} now={now} />)}
          </div>
        </div>
      </CardStage>
      {!drawn && <Skeleton className="absolute inset-0 rounded-[inherit]" />}
    </div>
  );
}

/** One of Pro or of a product: its picture at its own shape, which runs while someone is on the card. */
export function ProPreview({ name, title, pictures, tall, ground }: { name: string; title: string; pictures: Pictures; tall?: boolean; /** It fills its card with the colour its product stands on. */ ground?: boolean }) {
  const size = pictures.light;
  return (
    <div data-item-box className={boxOf(tall)}>
      <div data-item-thing className="absolute inset-0">
        {ground && size && <PictureGround pictures={pictures} />}
        {size && (
          <LivePart live={`/view/${name}`} size={size} title={title} className={cn("absolute inset-0 [container-type:size]", ground && "bg-transparent dark:bg-transparent")}>
            <span className="absolute inset-0 grid place-items-center">
              {/* As large as it will be when it runs, with the same room around it (live-part.tsx). */}
              <span className="relative block" style={{ aspectRatio: `${size.width} / ${size.height}`, width: `min(${size.width}px, ${(100 * size.width) / (size.width + 48)}cqw, ${(100 * size.width) / (size.height + 48)}cqh)` }}>
                <ProPicture pictures={pictures} sizes="420px" alt="" className={cn("absolute inset-0 size-full rounded-card object-contain", /* The box a part was cut out of can leave a thin line on the edge of its picture. */ ground && "[clip-path:inset(2px)]")} />
              </span>
            </span>
          </LivePart>
        )}
      </div>
    </div>
  );
}

/** A few parts of a product, one over the other, on the colour they stand on. They are to see its look, so each is as large as in a card of its own. */
export function ProductSample({ sample }: { sample: Pictures[] }) {
  return (
    <span className={cn(BOX, "grid content-center justify-items-center [container-type:size]")}>
      {sample[0] && <PictureGround pictures={sample[0]} />}
      {sample.map((pictures, n) => (
        /* It goes a little over the next one, by most of the empty room a picture has around its part. */
        // eslint-disable-next-line shadcn/no-inline-styles -- how far depends on the width of the picture
        <span key={n} className="relative block" style={{ width: `min(${pictures.light!.width * 0.9}px, 100cqw)`, marginBlock: `max(-18px, ${-2000 / pictures.light!.width}cqw)`, clipPath: "inset(12% 1%)" }}>
          <ProPicture pictures={pictures} sizes="420px" alt="" />
        </span>
      ))}
    </span>
  );
}
