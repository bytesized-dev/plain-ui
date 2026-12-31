"use client";

import { useEffect, useLayoutEffect } from "react";

import { XIcon } from "@/components/icons/x";
import { OFFER_ID, OFFER_KEY } from "@/lib/offer";
import { cn } from "@/lib/utils";

const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Where the keyboard goes on once the button is gone: the menu it was in, the legal pages under it in the sidebar, or the logo. */
function next(button: HTMLElement) {
  const menu = button.closest<HTMLElement>("[role=dialog]");
  if (menu) return menu;
  const places = button.closest("[data-sidebar]")?.querySelectorAll<HTMLElement>("[data-sidebar-foot] :is(a, button)") ?? [];
  return [...places].find((el) => el.offsetParent) ?? document.querySelector<HTMLElement>("[data-site-bar] a, [data-sidebar] a");
}

/** Closes the offer everywhere, and remembers it in the browser. */
export function OfferClose({ className }: { className?: string }) {
  /* The early script runs only in a page that came with the offer in it, not after a click from the docs. */
  useLayout(() => {
    try {
      if (localStorage.getItem(OFFER_KEY) === OFFER_ID) document.documentElement.setAttribute("data-offer-closed", "");
    } catch {
      /* Storage is off, so nothing was remembered. */
    }
  }, []);
  return (
    <button
      type="button"
      aria-label="Close the offer"
      onClick={(event) => {
        const to = event.detail === 0 ? next(event.currentTarget) : null;
        document.documentElement.setAttribute("data-offer-closed", "");
        try {
          localStorage.setItem(OFFER_KEY, OFFER_ID);
        } catch {
          /* Storage is off, so it is closed until the next load. */
        }
        to?.focus({ preventScroll: true });
      }}
      className={cn("grid cursor-pointer place-items-center rounded-full text-ink-2 transition-colors hover:bg-hover hover:text-ink focus-ring", className)}
    >
      <XIcon />
    </button>
  );
}
