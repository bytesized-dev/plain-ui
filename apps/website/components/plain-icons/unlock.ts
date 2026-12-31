"use client";

/*
 * The drawings of the Pro icons. This site has only their pictures, and asks the account server for the rest:
 * for someone who is signed in and has Pro, or with a license key that was pasted here. The key stays in this
 * browser, and is only ever sent to that server.
 */
import { useEffect, useState, useSyncExternalStore } from "react";

import { askAgain, useWho } from "@/components/site/account/who";
import { toast } from "@/components/ui/toast";
import { ACCOUNTS_ON } from "@/lib/accounts";
import { onPartAddress } from "@/lib/addresses";
import { SITE_URL } from "@/lib/site";

import type { Drawings } from "./drawings";

const STORE = "plain-license";
const listeners = new Set<() => void>();

function onKey(listener: () => void) {
  listeners.add(listener);
  /* Also from another tab. */
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/* A browser that keeps nothing still has the key for as long as the page is open. */
let unsaved = "";
function readKey() {
  try {
    return localStorage.getItem(STORE) ?? unsaved;
  } catch {
    return unsaved;
  }
}

function writeKey(key: string) {
  unsaved = "";
  try {
    if (key) localStorage.setItem(STORE, key);
    else localStorage.removeItem(STORE);
  } catch {
    unsaved = key;
  }
  listeners.forEach((listener) => listener());
}

type Answer = { icons: Drawings } | { /** The server said no, as opposed to not being reached. */ refused: boolean; error: string };

/* What was opened, by the key or by "" for the account, so it is asked for once. */
const opened = new Map<string, Promise<Answer>>();

async function ask(key: string): Promise<Answer> {
  try {
    const apart = onPartAddress();
    /* The session belongs to the site's address, so the address of the icons asks there (lib/address-account.ts). */
    const response = await fetch(`${apart ? SITE_URL : ""}/api/pro-icons`, key ? { headers: { Authorization: `Bearer ${key}` }, credentials: "omit" } : { credentials: apart ? "include" : "same-origin" });
    const data = await response.json().catch(() => undefined);
    if (response.ok && data?.icons) return { icons: data.icons };
    return { refused: response.status === 401 || response.status === 403, error: typeof data?.error === "string" ? data.error : "Your Pro icons didn't load. Try again in a minute." };
  } catch {
    return { refused: false, error: "We can't reach Plain UI. Check your connection and try again." };
  }
}

function open(key: string) {
  const known = opened.get(key);
  if (known) return known;
  const answer = ask(key);
  opened.set(key, answer);
  /* One that failed is asked for again. */
  void answer.then((got) => "icons" in got || opened.delete(key));
  return answer;
}

/** Takes a pasted key, and keeps it when it opens the icons. Answers what went wrong, or nothing. */
export async function tryKey(key: string) {
  const answer = await open(key);
  if (!("icons" in answer)) return answer.error;
  writeKey(key);
}

export function forgetKey() {
  opened.clear();
  writeKey("");
}

/**
 * The drawings of the Pro icons for someone who may have them, and what opened them. Until they are here, `wait`
 * says whether they are on their way or did not come, and `retry` asks again.
 */
export function useProIcons() {
  const who = useWho();
  const key = useSyncExternalStore(onKey, readKey, () => "");
  const member = who === "pro";
  const [got, setGot] = useState<{ icons: Drawings; by: "account" | "key"; key: string }>();
  const [tries, setTries] = useState(0);
  const [failed, setFailed] = useState("");
  /* What is being asked for, and "" when there is nothing to ask with. */
  const wanted = ACCOUNTS_ON && (member || key) ? `${member}:${key}:${tries}` : "";
  useEffect(() => {
    if (!wanted) return;
    let over = false;
    void (async () => {
      let by: "account" | "key" = member ? "account" : "key";
      let answer = await open(member ? "" : key);
      /* The page had Pro wrong, such as after a session ended. Asking who it is sets that right. */
      if (member && "refused" in answer && answer.refused) {
        void askAgain();
        /* The key still opens them. */
        if (key) [by, answer] = ["key", await open(key)];
      }
      if (over) return;
      if ("icons" in answer) return setGot({ icons: answer.icons, by, key });
      setFailed(wanted);
      if (by === "key" && answer.refused) forgetKey();
      /* A session that has ended says nothing: the page just stays as it is for a visitor. */
      if (by === "key" || !answer.refused) toast.error(answer.error);
    })();
    return () => {
      over = true;
    };
  }, [wanted, member, key]);
  /* Only while what opened them still holds: a key that was removed or a session that ended closes them. */
  const pro = ACCOUNTS_ON && got && (got.by === "key" ? got.key === key : member) ? got : undefined;
  const wait = pro || !wanted ? undefined : failed === wanted ? ("failed" as const) : ("loading" as const);
  return { pro, wait, retry: () => setTries((n) => n + 1) };
}
