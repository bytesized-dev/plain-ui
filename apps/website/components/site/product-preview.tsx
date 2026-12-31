"use client";

import { useProOpen } from "@/components/docs/pro-open";
import { ProStage } from "@/components/docs/pro-stage";

import { ItemFrame } from "./item/item-frame";
import { ProductVideo } from "./product-video";

/** Only the active Preview tab owns the product frame. */
export function ProductPreview({ video, live, ...stage }: { video?: boolean; live: string } & React.ComponentProps<typeof ProStage>) {
  const open = useProOpen();
  return (
    <div className="relative overflow-hidden rounded-card bg-canvas dark:bg-surface">
      {open ? (
        <div className="aspect-[1/2] max-h-[780px] w-full sm:aspect-[16/10] sm:max-h-none">
          <ItemFrame item={{ name: stage.product, title: stage.title }} product={live} there />
        </div>
      ) : open === false ? (
        <>
          {video ? <ProductVideo key={stage.product} name={stage.product} title={stage.title} /> : <ProStage {...stage} size="desktop" />}
          <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-fill/90 px-3 py-1 text-[13px] text-ink">{video ? "Video preview" : "Linked screenshots"}</span>
        </>
      ) : <div aria-busy className="aspect-video" />}
    </div>
  );
}
