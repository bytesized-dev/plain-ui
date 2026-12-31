"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

import { useProClosed } from "@/components/docs/pro-open";
import { ProStage } from "@/components/docs/pro-stage";
import { cn } from "@/lib/utils";

import { ItemFrame } from "./item/item-frame";
import { coverNow, noCover, onCover, setCover } from "./product-cover";
import { ProductVideo } from "./product-video";

/** The preview of a product on its page. It comes with the picture of the card it grew out of (product-motion.tsx), until the app runs. */
export function ProductPreview({ slug, video, live, ...stage }: { slug: string; video?: boolean; live: string } & React.ComponentProps<typeof ProStage>) {
  const closed = useProClosed();
  const known = useSyncExternalStore(onCover, coverNow, noCover);
  const cover = known?.slug === slug ? known : undefined;
  const there = cover?.there ?? true;
  /* Whoever leaves the page takes the picture away with it. */
  useLayoutEffect(
    () => () => {
      if (coverNow()?.slug === slug) setCover(undefined);
    },
    [slug],
  );

  return (
    <div data-item-stage className={cn("relative aspect-[16/10] w-full overflow-hidden rounded-card bg-canvas dark:bg-surface", !closed && "max-sm:aspect-[1/2] max-sm:max-h-[780px]")}>
      <div data-item-room className="absolute inset-0">
        {closed ? (
          <div data-item-thing="" data-item-sheet="" className="relative size-full">
            {video ? <ProductVideo key={stage.product} name={stage.product} title={stage.title} /> : <ProStage {...stage} />}
            <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-fill/90 px-3 py-1 text-[13px] text-ink">{video ? "Video preview" : "Linked screenshots"}</span>
            {cover?.picture && (
              // eslint-disable-next-line @next/next/no-img-element -- the one of the card, made at this size already
              <img src={cover.picture} alt="" data-item-cover decoding="sync" className={cn("pointer-events-none absolute inset-x-0 top-0 w-full", there && "opacity-0 transition-opacity duration-(--motion-base) motion-reduce:transition-none")} />
            )}
          </div>
        ) : (
          <ItemFrame item={{ name: stage.product, title: stage.title, picture: cover?.picture || undefined }} product={live} there={there} />
        )}
      </div>
    </div>
  );
}
