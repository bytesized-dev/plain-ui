"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/**
 * A script that runs while the page is read, before it is painted. It is only in the HTML from the server. A browser
 * runs none that React makes after a click inside the site, and React says so in the console.
 */
export function EarlyScript({ code }: { code: string }) {
  const fromServer = useSyncExternalStore(never, () => false, () => true);
  return fromServer ? <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: code }} /> : null;
}
