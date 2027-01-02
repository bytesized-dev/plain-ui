"use client";

import { useEffect } from "react";

import { note, type Notes } from "@/lib/note";

/* Whoever goes through a list with the arrows passes many things without looking at them. */
const LOOKED = 1000;

/** Counts a thing of the library once it has been looked at for a second, on its own page or open over a list (docs/MEASURING.md). Without `item` it counts nothing. */
export function useOpened(kind: Notes["item opened"]["kind"], item: string | undefined, pro: boolean) {
  useEffect(() => {
    if (!item) return;
    const looked = setTimeout(() => note("item opened", { kind, item, pro }), LOOKED);
    return () => clearTimeout(looked);
  }, [kind, item, pro]);
}

/** The same for a page that runs on the server. */
export function Opened({ kind, item, pro }: Notes["item opened"]) {
  useOpened(kind, item, pro);
  return null;
}
