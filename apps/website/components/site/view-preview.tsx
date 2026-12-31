"use client";

import { askWhole } from "./product-cover";
import { OPENS } from "./product-preview";
import { openTab } from "./product-tabs";

/**
 * Grows the preview of a product to the whole window, on its page (product-preview.tsx). It is a link to /try/<product>, so it
 * can be opened in a tab too, and that is the address it has while it is open.
 */
export function ViewPreview({ slug, ...props }: { slug: string } & Omit<React.ComponentProps<"a">, "href" | "onClick">) {
  return (
    <a
      {...props}
      {...{ [OPENS]: slug }}
      /* It opens in place, so its page is not fetched ahead (near.tsx). */
      data-picks
      href={`/try/${slug}`}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        /* It grows out of the preview, so that tab comes first. */
        if (window.location.hash) openTab();
        askWhole(slug);
      }}
    />
  );
}
