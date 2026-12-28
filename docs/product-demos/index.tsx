"use client";

import { later } from "@/lib/later";

/* The live parts of each free product, by registry name. Their code loads when the first one is shown. */
const PRODUCTS: Record<string, React.ComponentType<{ name: string }>> = {
  parley: later(() => import("./parley").then((module) => module.ParleyDemo)),
};

export function ProductDemo({ name }: { name: string }) {
  const Demo = PRODUCTS[name.split("-")[0]];
  return Demo ? <Demo name={name} /> : null;
}
