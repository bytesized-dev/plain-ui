"use client";

import { useEffect } from "react";

import { note, type Notes } from "@/lib/note";

/* Whoever goes through a list with the arrows passes many things without looking at them. */
const LOOKED = 1000;

/** Counts a thing of the library once it has been looked at for a second, on its own page or open over a list (docs/MEASURING.md). Without `item` it counts nothing. */
export function useOpened(kind: Notes["item opened"]["kind"], item: string | undefined, pro: boolean) {
  useEffect(() => {
    if (!item) return;
    let looked: ReturnType<typeof setTimeout> | undefined;
    /* A tab that was opened in the background is looked at once someone goes to it. */
    const look = () => {
      clearTimeout(looked);
      if (document.visibilityState === "hidden") return;
      looked = setTimeout(() => {
        document.removeEventListener("visibilitychange", look);
        note("item opened", { kind, item, pro });
      }, LOOKED);
    };
    look();
    document.addEventListener("visibilitychange", look);
    return () => {
      clearTimeout(looked);
      document.removeEventListener("visibilitychange", look);
    };
  }, [kind, item, pro]);
}

/** The same for a page that runs on the server. */
export function Opened({ kind, item, pro }: Notes["item opened"]) {
  useOpened(kind, item, pro);
  return null;
}
