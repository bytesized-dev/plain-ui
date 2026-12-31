"use client";

import { useSyncExternalStore } from "react";

import type { Mode } from "@/lib/look";
import { PRO_LOCAL, PRO_URL } from "@/lib/site";

/** Open, with the address of each product that has its own, by the name of the product. */
type Answer = { addresses: Record<string, string> } | "closed" | "unreachable";

/* On one computer it is enough that it answers. */
const answers = () => fetch(`${PRO_URL}/robots.txt`, { mode: "no-cors", cache: "no-store" }).then((): Answer => ({ addresses: {} }));
/* Online it can be closed for a while. */
const isOpen = () =>
  fetch(`${PRO_URL}/open.json`, { cache: "no-store", signal: AbortSignal.timeout(4000) })
    .then((answer) => answer.json())
    .then((said: { open?: boolean; addresses?: Record<string, string> }): Answer => (said.open === true ? { addresses: said.addresses ?? {} } : "closed"));

/* Every frame and link shares one availability check. Hydration starts with the server's answer. */
const initial = (): Answer | undefined => PRO_URL ? undefined : "closed";
let known = initial();
const listeners = new Set<() => void>();
let checking = false;
let timer: number | undefined;

async function check() {
  if (checking || (!PRO_LOCAL && known && known !== "unreachable")) return;
  checking = true;
  const next = await (PRO_LOCAL ? answers() : isOpen()).catch(() => "unreachable" as const);
  checking = false;
  if (known === next || (PRO_LOCAL && typeof known === "object" && typeof next === "object")) return;
  known = next;
  for (const tell of listeners) tell();
}

function subscribe(tell: () => void) {
  listeners.add(tell);
  if (PRO_URL && listeners.size === 1) {
    void check();
    if (PRO_LOCAL) timer = window.setInterval(check, 5000);
  }
  return () => {
    listeners.delete(tell);
    if (!listeners.size) window.clearInterval(timer);
  };
}

function useAnswer() {
  return useSyncExternalStore(subscribe, () => known, initial);
}

/**
 * True when Plain Pro runs live at PRO_URL, false when it doesn't, and undefined until that is known. For the preview
 * of a whole product, which goes on to the app.
 */
export function useProOpen() {
  const answer = useAnswer();
  return answer && typeof answer === "object";
}

/**
 * True once it is known that Plain Pro has nothing to show here: there is no address for it, or it is closed. Only then a
 * preview is a picture. Until then the real thing already loads, because waiting for the answer first would make every preview later.
 */
export function useProClosed() {
  const answer = useAnswer();
  return answer === "closed" || answer === "unreachable";
}

/**
 * Where something of Plain Pro opens in a tab of its own. A page of a product (inApp in pro-page.tsx) is at the address
 * of that product, and all the rest is at PRO_URL. Undefined while it isn't open. A frame always uses PRO_URL.
 */
export function useOwnTab(live: string, mode: Mode) {
  const answer = useAnswer();
  if (typeof answer !== "object") return undefined;
  const product = /^\/preview\?to=%2F(\w+)/.exec(live)?.[1];
  return `${(product && answer.addresses[product]) || PRO_URL}${withMode(live, mode)}`;
}

export const withMode = (live: string, mode: Mode) => `${live}${live.includes("?") ? "&" : "?"}mode=${mode}`;
