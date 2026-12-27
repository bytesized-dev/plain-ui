"use client";

import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { DEFAULT_LOOK, getLook, setLook, subscribeLook } from "@/lib/look";

/** Light or dark, and the density, for the whole app. Both are kept in the browser. */
export function Look() {
  const { mode, density } = useSyncExternalStore(subscribeLook, getLook, () => DEFAULT_LOOK);
  return (
    <div className="flex gap-2">
      <Button size="sm" variant="secondary" onClick={() => setLook({ mode: mode === "dark" ? "light" : "dark" })}>
        {mode === "dark" ? "Light" : "Dark"}
      </Button>
      <Button size="sm" variant="secondary" onClick={() => setLook({ density: density === "compact" ? "comfortable" : "compact" })}>
        {density === "compact" ? "Comfortable" : "Compact"}
      </Button>
    </div>
  );
}
