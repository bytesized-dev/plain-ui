"use client";

import { usePathname } from "next/navigation";

import { Toaster } from "@/components/ui/toast";

/** The toasts of the parts at /parts. The forms app at /parley brings its own, so with these every one of them would show twice. */
export function PartToasts() {
  return usePathname().startsWith("/parts/") ? <Toaster /> : null;
}
