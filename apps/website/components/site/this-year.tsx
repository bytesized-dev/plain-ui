"use client";

import { useOpenedAt } from "./new-badge";

/** The year it is now. A page is a file that was built some time ago, so the browser fills it in. */
export function ThisYear() {
  const now = useOpenedAt();
  return now ? new Date(now).getFullYear() : null;
}
