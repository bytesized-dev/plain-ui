"use client";

import { Suspense, useEffect, useState } from "react";

import { whenQuiet } from "./quiet";

/** The movement of a product (product-motion.tsx), in a file of its own that comes when the page has nothing left to do. Before that a product opens without it. */
export function ProductMotion() {
  const [Motion, setMotion] = useState<React.ComponentType>();
  useEffect(() => whenQuiet(() => void import("./product-motion").then((m) => setMotion(() => m.ProductMotion), () => {})), []);
  return Motion ? (
    <Suspense>
      <Motion />
    </Suspense>
  ) : null;
}
