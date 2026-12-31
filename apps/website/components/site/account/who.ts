"use client";

import { useSyncExternalStore } from "react";

import { ACCOUNTS_ON, FACE_KEY } from "@/lib/accounts";
import { onPartAddress, share } from "@/lib/addresses";
import { note } from "@/lib/note";
import { SITE_URL } from "@/lib/site";

import { call, type Account, type Wish } from "./api";
import { faceNow, keepFace, packFace } from "./face";
import { onWho, tellWho, whoNow, type Who } from "./member";

export { onWho, whoNow };

export const useWho = () => useSyncExternalStore(onWho, whoNow, () => "visitor" as Who);

let asked: Promise<Account | undefined> | undefined;
/** The account, asked for once for each page load. */
export const accountOnce = () =>
  (asked ??= call<Account>("account").then((answer) => {
    if (answer.ok) keepFace(answer.data);
    else asked = undefined;
    if (answer.ok) noteAtDocs(answer.data.pro ? "pro" : "free");
    else if (answer.status === 401) noteAtDocs("");
    /* The cookie is new too, also when someone has Pro now, or not any more. */
    tellWho();
    return answer.ok ? answer.data : undefined;
  }));

/* The server's answer changes the cookies of the site. At the address of the docs they are changed here. */
function noteAtDocs(who: "" | "free" | "pro") {
  if (!onPartAddress()) return;
  const face = who ? faceNow() : null;
  document.cookie = `plain_account=${who}; Path=/; Max-Age=${who ? 60 * 60 * 24 * 60 : 0}; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
  share("plain_who", who);
  share("plain_face", face ? packFace(face) : "");
}

/** After paying: the account says something else now. */
export const askAgain = () => ((asked = undefined), accountOnce());

/* Another person signed in, in another tab. */
if (typeof window !== "undefined") window.addEventListener("storage", (e) => e.key === FACE_KEY && (asked = undefined));

/** After signing out, or deleting the account. */
export function forgetWho() {
  asked = undefined;
  tellWho();
}

/** True when there is something to show about accounts: they are on, or someone is signed in. */
export const useAccounts = () => useWho() !== "visitor" || ACCOUNTS_ON;

/** Opens the window to join, from anywhere under the header. */
const JOIN = "plain:join";
export type Join = { title?: string; text?: string; wish?: Wish };
/** For someone who wants to see their account. */
export const TO_ACCOUNT = { title: "Sign in to Plain UI", text: "Your saved items and your license key are in your account." };
let waiting: Join | undefined;
export function join(what: Join = {}) {
  note("join opened", { to: what.wish?.buy ? "buy" : what.wish?.save ? "save" : "join" });
  /* A code is only sent for a page of the site. What was wanted goes along in the address, because the site can't read what is kept here. */
  if (onPartAddress()) {
    const wanted = new URLSearchParams({ next: what.wish?.next ?? window.location.pathname + window.location.search, ...(what.wish?.save && { save: what.wish.save }) });
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- it is another address
    return window.location.assign(`${SITE_URL}/signin?${wanted}`);
  }
  waiting = what;
  window.dispatchEvent(new Event(JOIN));
}
export function onJoin(open: (what: Join) => void) {
  const heard = () => {
    if (waiting) open(waiting);
    waiting = undefined;
  };
  window.addEventListener(JOIN, heard);
  /* A page can ask while it loads, before the header listens. */
  heard();
  return () => window.removeEventListener(JOIN, heard);
}

export async function signOut() {
  const answer = await call("auth/sign-out", "POST", {});
  if (answer.ok) {
    noteAtDocs("");
    keepFace(null);
    forgetWho();
  }
  return answer.ok;
}
