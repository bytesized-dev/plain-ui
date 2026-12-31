"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { faceNow, onFace, packFace } from "@/components/site/account/face";
import { onWho } from "@/components/site/account/member";
import { WHO_COOKIE } from "@/lib/accounts";
import { PARTS, otherAddress, share } from "@/lib/addresses";
import { LOOK_KEY, subscribeLook } from "@/lib/site-look";
import { SITE_URL } from "@/lib/site";

/*
 * A link inside the site changes the page without loading it, which can't go to another address.
 * So a press on a link to a page of the other one loads it. A move made by code is caught after it.
 */
export function Addresses() {
  const path = usePathname();

  useEffect(() => {
    if (!PARTS.length) return;
    const to = otherAddress(new URL(window.location.href));
    if (to) window.location.replace(to);
  }, [path]);

  useEffect(() => {
    if (!PARTS.length) return;
    /* On the window, so it comes before the link's own handler, which then leaves the press alone. */
    const press = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || link.target || link.hasAttribute("download")) return;
      const to = otherAddress(new URL(link.href));
      if (!to) return;
      e.preventDefault();
      window.location.assign(to);
    };
    window.addEventListener("click", press, true);
    /* Someone signed in or out on this page, or their picture came. Only the site knows who it is. */
    const tell = () => {
      if (window.location.hostname !== new URL(SITE_URL).hostname) return;
      const who = WHO_COOKIE.exec(document.cookie)?.[1] ?? "";
      const face = who ? faceNow() : null;
      share("plain_who", who);
      share("plain_face", face ? packFace(face) : "");
    };
    const stops = [onWho(tell), onFace(tell)];
    /* The look of the site is a file of the kit, so it is shared from here each time it changes. */
    const look = subscribeLook(() => {
      try {
        const kept = localStorage.getItem(LOOK_KEY);
        if (kept) share("plain_look", encodeURIComponent(kept));
      } catch {}
    });
    return () => {
      window.removeEventListener("click", press, true);
      stops.forEach((stop) => stop());
      look();
    };
  }, []);

  return null;
}
