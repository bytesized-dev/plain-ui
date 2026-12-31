"use client";

/* What the menu of the picture lists, for the menu on a wide window (me-menu.tsx) and the sheet on a phone (me-sheet.tsx). */
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { BookmarkIcon } from "@/components/icons/bookmark";
import { CreditCardIcon } from "@/components/icons/credit-card";
import { DownloadIcon } from "@/components/icons/download";
import { KeyIcon } from "@/components/icons/key";
import { LockOpenIcon } from "@/components/icons/lock-open";
import { SettingsIcon } from "@/components/icons/settings";
import { NOTIFY } from "@/lib/accounts";

import type { Account } from "./api";
import { useFace } from "./face";
import { accountOnce, signOut } from "./who";

export type MenuProps = {
  pro: boolean;
  /** Signed in without Pro. Between signing in and the first answer it is neither. */
  free: boolean;
  /** "over" is open for as long as the mouse is on it. */
  open: false | "over" | "press";
  onClose: () => void;
  /** The button gets the focus back. */
  button: React.RefObject<HTMLButtonElement | null>;
  /** What is around everything that opens it. A press in there is not one outside the menu. */
  buttons: React.RefObject<HTMLElement | null>;
  labelledBy: string;
  onPointerEnter: React.PointerEventHandler;
  onPointerLeave: React.PointerEventHandler;
};

const UNLOCK = NOTIFY ? { href: "/notify", label: "Get notified", Icon: LockOpenIcon } : { href: "/pricing", label: "Unlock Pro", Icon: LockOpenIcon };
const KEY = { href: "/account#pro", label: "License key", Icon: KeyIcon };
const ACCOUNT = [
  { href: "/account#saved", label: "Saved", Icon: BookmarkIcon },
  { href: "/account#downloads", label: "Downloads", Icon: DownloadIcon },
  { href: "/account#billing", label: "Billing", Icon: CreditCardIcon },
  { href: "/account#settings", label: "Settings", Icon: SettingsIcon },
];

/** Only what is about the account. The rest of the site is in the main menu (lib/app-nav.ts). Sign out comes after these. */
export const rowsFor = ({ pro, free }: Pick<MenuProps, "pro" | "free">) => [...(free ? [UNLOCK] : pro ? [KEY] : []), ...ACCOUNT];

/*
 * Next moves to a tab of the page someone is on without telling the page (no hashchange), so
 * there this says it. The browser can't follow the link alone: Next would not know the
 * address, and Back from the next page would show the wrong one.
 */
export function RowLink({ href, onClick, ...props }: { href: string } & Omit<React.ComponentProps<"a">, "href">) {
  const here = usePathname() === href.split("#")[0] && href.includes("#");
  return (
    <Link
      {...props}
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (!here || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        window.history.pushState(null, "", href);
        window.dispatchEvent(new Event("hashchange"));
      }}
    />
  );
}

/** Whose menu it is. Undefined until the server has said it. */
export function useMe() {
  const [me, setMe] = useState<Account>();
  const face = useFace();
  useEffect(() => {
    let over = false;
    void accountOnce().then((account) => account && !over && setMe(account));
    return () => {
      over = true;
    };
    /* Another person can sign in in another tab. */
  }, [face?.letters, face?.picture]);
  return me;
}

export function useSignOut() {
  const router = useRouter();
  return async () => {
    if (!(await signOut())) return;
    if (["/account", "/library"].includes(window.location.pathname)) router.push("/");
    /* A visitor has the landing page at "/", and whoever joins there goes on to the library. */
    if (window.location.pathname === "/") {
      window.history.replaceState(null, "", "/");
      document.documentElement.removeAttribute("data-landing-open");
    }
  };
}
