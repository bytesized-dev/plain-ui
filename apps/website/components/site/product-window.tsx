"use client";

import { useEffect } from "react";
import Link from "next/link";

import { useOwnTab, useProClosed } from "@/components/docs/pro-open";
import { ProStage } from "@/components/docs/pro-stage";

import { later } from "@/lib/later";

import { useLook } from "./look";

const ItemView = later(() => import("./item/item-view").then((m) => m.ItemView));

/**
 * What is at /try/<product>: it goes on to the demo of the product, for a link from before "View preview" led there
 * itself. Where Plain Pro isn't open, the pictures of the product are there to click through instead.
 */
export function ProductWindow({ home, live, free, ...stage }: { home: string; live: string; free?: boolean } & React.ComponentProps<typeof ProStage>) {
  const closed = useProClosed();
  const demo = useOwnTab(live, useLook().mode);
  /* In the place of this page, so that Back doesn't come here and leave again. */
  useEffect(() => {
    if (demo) window.location.replace(demo);
  }, [demo]);

  if (!closed)
    return (
      <main className="grid min-h-dvh content-center justify-items-center gap-2 px-6 text-center">
        <p role="status" className="text-[15px] text-ink-2">
          Opening the demo of the {stage.title}
        </p>
        <Link href={home} className="rounded-sm text-[14px] font-medium underline underline-offset-4 focus-ring">
          Go to its page
        </Link>
      </main>
    );
  return (
    <main>
      <ItemView
        kind="part"
        item={{ name: home.slice("/products/".length), title: stage.title, pro: !free }}
        product={{ home, pictures: (size, mode) => <ProStage {...stage} /* Until a phone is asked for, a small window gets the pictures of a phone by itself. */ size={size === "phone" ? "phone" : undefined} mode={mode} /> }}
      />
    </main>
  );
}
