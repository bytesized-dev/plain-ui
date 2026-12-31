"use client";

import { usePathname } from "next/navigation";

import { Toaster } from "@/components/ui/toast";

/** The toasts of the parts at /parts and the demos at /demo. The forms app at /parley brings its own, so with these every one of them would show twice. */
export function PartToasts() {
  return /^\/(parts|demo)\//.test(usePathname()) ? <Toaster /> : null;
}
