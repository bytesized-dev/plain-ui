"use client";

/*
 * Someone who is signed in has the library for a home page. The Worker or MEMBER_SCRIPT sends them there when "/" is
 * loaded, useHome (use-home.ts) leads there at once, and this does it for any other way inside the site to "/". LANDING stays.
 */
import { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";

import { asksLanding, MEMBER_HOME } from "@/lib/accounts";

export function MemberHome() {
  const router = useRouter();
  useLayoutEffect(() => {
    const html = document.documentElement;
    if (asksLanding(window.location.search)) html.setAttribute("data-landing-open", "");
    else if (html.hasAttribute("data-member")) router.replace(MEMBER_HOME);
    return () => html.removeAttribute("data-landing-open");
  }, [router]);
  return null;
}
