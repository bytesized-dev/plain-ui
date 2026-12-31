"use client";

import { useLayoutEffect, useState } from "react";

import { useProClosed } from "@/components/docs/pro-open";
import { LiveFrame, type LiveFrameProps } from "@/components/site/live-frame";
import { GROUND, PartGround, phonePictures, ProPicture } from "@/components/site/pro-picture";
import type { ItemData } from "@/lib/item-data";
import type { Mode } from "@/lib/look";
import { PAGE_SIZES, partScale, partWidth } from "@/lib/page-size";
import { useSmall } from "@/lib/use-small";
import { cn } from "@/lib/utils";

import type { ViewItem } from "./item-view";

type Props = {
  item: ViewItem;
  product?: string;
  /** What runs, for something of Plain Pro. Left out until that is known. */
  view?: NonNullable<ItemData["views"]>[number];
  mode?: Mode;
  /** For screens and flows: the page as on a computer, or as on a phone. */
  viewport?: "desktop" | "phone";
  /** It is a component or a block, which stands in the middle and is not a page made smaller. */
  part?: boolean;
  there: boolean;
  /** Its picture at the size of this box, over the one of the card. It is there from the start, however someone came. */
  still?: React.ReactNode;
  /** It is on its way back into its card. */
  leaving?: boolean;
  onReady?: () => void;
  /** The menu of a demo is shown around the frame, so the demo leaves its own out. */
  outside?: boolean;
  onMenu?: LiveFrameProps["onMenu"];
};

/** Something that runs in the box around it. Out of a card it comes with the picture of that card, until it runs and is at its place. Where Plain Pro is closed it stays a picture. */
export function ItemFrame({ part, ...props }: Props) {
  return part ? <PartFrame {...props} /> : <PageFrame {...props} />;
}

/** What runs, and how far it is. */
function useRuns({ item, product, view, onReady }: Props) {
  const [ready, setReady] = useState("");
  /* Next keeps a page that someone left, hidden, and by the time they are back the frame has run something else. */
  useLayoutEffect(() => () => setReady(""), []);
  /* A part of a product runs in the live demos, also one that is free. */
  const demos = !!(product || item.pro || item.of);
  const closed = useProClosed() && demos;
  const live = demos ? (product ?? view?.live) : `/view/${item.name}`;
  /* The card shows the first page of it. */
  const [first, setFirst] = useState({ of: item.name, live });
  if (first.of !== item.name || (!first.live && live)) setFirst({ of: item.name, live });
  return {
    closed,
    live,
    /** What the card shows is what was asked for. */
    asCard: first.of !== item.name || live === first.live,
    drawn: closed ? !!(view?.pictures?.light || view?.pictures?.dark) : !!live && ready === live,
    demos,
    frame: {
      title: `${item.title} preview`,
      onReady: (live: string) => {
        setReady(live);
        onReady?.();
      },
      /* Its box says what happened, and the picture would hide that. */
      onFailed: setReady,
    },
  };
}

const NOTHING = <span className="pointer-events-none absolute inset-x-0 top-3 z-1 mx-auto w-fit rounded-full bg-fill/90 px-3 py-1 text-[13px] text-ink">Preview unavailable</span>;

/* A page at phone size in the middle, with some room around it. */
const PHONE = "m-auto h-fit rounded-[28px] shadow-pop aspect-[390/780] w-[min(390px,100cqw-32px,50cqh-24px)]";

/**
 * A whole page, which fills the box from edge to edge. Its picture was taken in a window of PAGE_SIZES, so it runs in one
 * that is as wide, made smaller to fit. The card, its picture and what runs are then the same page at one scale, and lie on
 * each other all the way. A box that is lower than that shape shows less of its foot.
 */
function PageFrame(props: Props) {
  const { item, view, mode, viewport = "desktop", there, leaving, still, outside, onMenu } = props;
  const { closed, live, asCard, drawn, demos, frame } = useRuns(props);
  /* Where the cards change to the picture at phone size too (screen-picture.tsx). */
  const small = useSmall();
  /* A page at phone size, on a computer. */
  const phone = viewport === "phone" && !small;
  const pictures = view?.pictures;
  const gone = drawn && there;
  /* On its way back it looks as its card does, whatever was opened, picked or typed in it. */
  const covers = leaving || (asCard && !gone && !phone);
  return (
    <div className="size-full [container-type:size]">
      <div data-item-thing="" data-item-sheet="" className="relative size-full">
        <div
          className={cn("absolute inset-0 overflow-hidden", closed ? "bg-canvas dark:bg-surface" : "bg-page", phone && PHONE)}
        >
          {!closed && live && <LiveFrame {...frame} onMenu={onMenu} item={{ live, mode, pro: demos, outside }} width={(phone || small ? PAGE_SIZES.phone : PAGE_SIZES.wide).width} />}
          {closed && view && drawn && <ProPicture pictures={((phone || small) && pictures?.phone ? phonePictures(pictures) : pictures) ?? {}} mode={mode} alt={`${item.title}, ${view.label}`} />}
          {closed && !drawn && !item.picture && NOTHING}
        </div>
        {(item.picture || still) && (
          <div key={item.name} data-item-cover className={cn("pointer-events-none absolute inset-0", (gone || leaving) && "transition-opacity duration-(--motion-base) motion-reduce:transition-none", !covers && "opacity-0")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- the one of the card, made at this size already */}
            {item.picture && <img src={item.picture} alt="" decoding="sync" className="absolute inset-x-0 top-0 w-full" />}
            {still && <div className="absolute inset-0">{still}</div>}
          </div>
        )}
      </div>
    </div>
  );
}

/* Smaller than this nobody can read or press what is in it. */
const LEAST = 0.5;

/* Fading a picture would show both at once, a few pixels apart. So it goes in one step, when what runs under it is all there, and comes back the same way. */
const FADES_LATE = "opacity-0 transition-opacity delay-(--motion-base) duration-0 motion-reduce:delay-0";

/**
 * A component or a block, in the middle of the box. It runs in the room its picture was taken in, made smaller to fit as its
 * card does, so it has the same lines there. One that would get too small is laid out in the box instead.
 */
function PartFrame(props: Props) {
  const { item, view, mode, there, leaving } = props;
  const { closed, live, asCard, drawn, demos, frame } = useRuns(props);
  const ground = "bg-canvas dark:bg-surface";
  const cover = asCard || leaving ? item.picture : undefined;
  const pictures = view?.pictures;
  /* As large as it is when it runs. The files have more pixels than that. */
  const size = item.size ?? pictures?.light;
  const gone = drawn && there;
  const still = (
    <>
      {closed && view && gone && <ProPicture pictures={pictures ?? {}} mode={mode} alt={`${item.title}, ${view.label}`} />}
      {/* eslint-disable-next-line @next/next/no-img-element -- the one of the card, made at this size already */}
      {cover && <img src={cover} alt="" className={cn("absolute inset-x-0 top-0 w-full", gone && FADES_LATE)} />}
    </>
  );
  /* What runs fills the box, with the part in its middle, so all of the box travels between the card and here. A picture alone is its own size. */
  return (
    <div className={cn("relative size-full overflow-hidden", ground)}>
      {/* The colour of its product fills all of the box, as on its card. On the way the part is smaller than the box, so this doesn't travel with it. */}
      {size && !size.room && (closed && gone ? (
        <PartGround pictures={pictures ?? {}} mode={mode} />
      ) : cover && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- the same picture as below */}
          <img src={cover} alt="" className={cn("w-full", GROUND)} />
        </span>
      ))}
      <div data-item-thing="" className="relative size-full overflow-hidden [container-type:size]">
        {!closed && live && (
          <LiveFrame
            {...frame}
            item={{ live, mode, pro: demos, part: true }}
            width={size && ((box) => {
              const scale = partScale(size, box);
              return scale < LEAST ? undefined : box.width / scale;
            })}
            /* The picture of a part is smaller than its box. What runs comes and goes behind it, so the box around it doesn't jump. */
            className={cn(ground, size && cover && "transition-opacity motion-reduce:transition-none", size && cover && (gone ? "duration-(--motion-base)" : "opacity-0 duration-(--motion-fast)"))}
          />
        )}
        {closed && !gone && !cover && NOTHING}
        {size ? (
          <div className="pointer-events-none absolute inset-0 grid place-content-center">
            {/* The box it was cut out of can leave a thin line on the edge of its picture. */}
            <div data-item-cover className={cn("relative", !size.room && "[clip-path:inset(3px_round_14px)]")} style={{ aspectRatio: `${size.width} / ${size.height}`, width: partWidth(size) }}>
              {still}
            </div>
          </div>
        ) : (
          <div className={cn("pointer-events-none absolute inset-0", closed && "grid place-items-center [&_img]:max-h-full [&_img]:object-contain")}>{still}</div>
        )}
      </div>
    </div>
  );
}
