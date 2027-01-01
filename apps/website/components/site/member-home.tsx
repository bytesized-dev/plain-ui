"use client";

/*
 * Nobody who is signed in sees the landing page: the library is their home. MEMBER_SCRIPT sends them there when "/" is
 * loaded and useHome (use-home.ts) leads there at once. This does it for any other way to "/": a link inside the site, a page the
 * browser kept for Back, and signing in from another tab while this one is open.
 */
import { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";

import { MEMBER_HOME } from "@/lib/accounts";

import { isArriving, onWho, whoNow } from "./account/member";

export function MemberHome() {
  const router = useRouter();
  useLayoutEffect(() => {
    /* Whoever signs in on this page may be on the way to the checkout. arrive() in account/api.ts opens the next page then. */
    const leave = () => whoNow() !== "visitor" && !isArriving() && router.replace(MEMBER_HOME);
    leave();
    const stop = onWho(leave);
    return () => {
      stop();
      document.documentElement.removeAttribute("data-going-home");
    };
  }, [router]);
  return null;
}
