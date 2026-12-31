"use client";

import { useEffectEvent, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { Dialog } from "radix-ui";

import { XIcon } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import { ACCOUNTS_ON } from "@/lib/accounts";
import { LIGHT_MODE } from "@/lib/light-mode";
import { cn } from "@/lib/utils";

import { GitHubRow } from "./github-link";
import { useCloseOnLeave } from "./leave";
import { Logo } from "./logo";
import { ThemeSeg } from "./look";
import { BAR, type LibraryPage, type NavPage } from "./main-nav";
import { useHome } from "./use-home";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where the button that opens it is, from the top and from the right of the page. The menu grows out of it. */
  from: { top: number; right: number };
  /** The button gets the focus back. */
  button: React.RefObject<HTMLButtonElement | null>;
  library: (LibraryPage & NavPage)[];
  pages: NavPage[];
  /** The pages of the section you are in. The library above them is then a short list without drawings. */
  children?: React.ReactNode;
  /** The size of the drawing in the logo of the bar above. */
  mark?: string;
  /** The class that hides the row for light and dark from the width where the bar above has a button for it. */
  themeRow?: string;
};

/** The space between the top of the menu and its close button, which lies on the button that opened it. site.css has the sides. */
const GAP = 6;

/**
 * The logo while the menu is open: the one in the bar, held in its place over the dark and the menu, which
 * grows under it. So it is never drawn twice and never moves. The one in the bar is out of sight meanwhile.
 * A window that grew wide has no button and no menu, so this closes it then.
 */
function HeldLogo({ button, href, mark, close }: { button: Props["button"]; href: string; mark?: string; close: () => void }) {
  const gone = useEffectEvent(close);
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const own = button.current?.closest("header")?.querySelector<HTMLElement>("[data-logo]");
    const held = box.current;
    if (!own || !held) return;
    const place = () => {
      if (!button.current?.getClientRects().length) return gone();
      const at = own.getBoundingClientRect();
      Object.assign(held.style, { left: `${at.left}px`, top: `${at.top}px` });
    };
    place();
    own.style.visibility = "hidden";
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("resize", place);
      own.style.visibility = "";
    };
  }, [button]);
  return (
    <div ref={box} className="pointer-events-auto fixed z-10" onClick={close}>
      <Logo href={href} mark={mark} />
    </div>
  );
}

/** The menu on a small screen. nav.tsx loads it when it is needed. */
export function PhoneMenu({ open, onOpenChange, from, button, library, pages, children, mark, themeRow = "min-[360px]:hidden" }: Props) {
  useCloseOnLeave(open, onOpenChange);
  const home = useHome();
  const top = from.top - GAP;
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-overlay ease-plain data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:duration-(--motion-slow) data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-(--motion-base)" />
        {/* The dialog itself takes no room and no presses. In it are the logo, which stays where the bar had it, and the menu. */}
        <Dialog.Content
          data-silent
          aria-describedby={undefined}
          className="phone-menu-layer pointer-events-none! fixed inset-0 z-50 text-ink outline-none"
          /* Focus the dialog, not whichever link happens to mount first. Tab goes to the logo next. */
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement).focus({ preventScroll: true });
          }}
          /* Without preventScroll the page goes back to where the sticky bar with the button began. */
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            button.current?.focus({ preventScroll: true });
          }}
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <HeldLogo button={button} href={home} mark={mark} close={() => onOpenChange(false)} />
          <div
            data-state={open ? "open" : "closed"}
            className={cn(BAR, "phone-menu pointer-events-auto fixed flex flex-col overflow-hidden rounded-3xl sm:w-[400px]")}
            style={{ top, maxHeight: `calc(100dvh - ${top + 8}px)`, "--from": `${from.right}px` } as React.CSSProperties}
          >
            {/* The row of the logo and the close button stays, and what is under it scrolls. */}
            <div className="h-[46px] shrink-0" />
            {/* Any link in the menu closes it, and so does a button that opens something else. */}
            <div
              className="min-h-0 overflow-y-auto overscroll-y-none"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a, [data-closes-menu]")) onOpenChange(false);
              }}
            >
              {library.length > 0 && (
                <ul aria-label="Library" className={cn("grid gap-0.5 p-2", children && "grid-cols-2")}>
                  {library.map((p) => (
                    <li key={p.href}>
                      <Link
                        href={p.href}
                        aria-current={p.on ? "page" : undefined}
                        className={cn(
                          "group/tile flex items-center rounded-2xl text-[15px] transition-colors hover:bg-hover focus-ring-inset",
                          children ? "h-10 gap-2 px-3" : "h-12 gap-3.5 pr-4 pl-3",
                          p.on && "bg-fill",
                        )}
                      >
                        {!children && p.art}
                        <span className="font-medium text-ink">{p.label}</span> {p.badge}{" "}
                        <span className={cn("text-[13px] text-ink-2 tabular-nums", !children && "ms-auto text-[14px]")}>{p.count.toLocaleString("en-US")}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {pages.length > 0 && (
                <ul className={cn("grid grid-cols-3 gap-0.5 px-2 pb-2", !children && "mx-2 border-t border-line px-0 pt-2")}>
                  {pages.map((p) => (
                    <li key={p.href}>
                      <Link
                        href={p.href}
                        aria-current={p.on ? "page" : undefined}
                        className={cn("flex h-11 items-center justify-center rounded-2xl text-[15px] text-ink-2 transition-colors hover:bg-hover hover:text-ink focus-ring-inset", p.on && "bg-fill text-ink")}
                      >
                        {p.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {children && <div className="border-t border-line">{children}</div>}
              <GitHubRow className="sm:hidden" />
              {ACCOUNTS_ON && LIGHT_MODE && (
                <div className={cn("flex items-center justify-between border-t border-line px-5 py-4 text-[15px] text-ink-2", themeRow)}>
                  Theme
                  <ThemeSeg />
                </div>
              )}
              <div className="p-2 pt-0 sm:hidden">
                <Button asChild size="lg" className="h-12 w-full">
                  <Link href="/docs/installation">Get started</Link>
                </Button>
              </div>
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" className="absolute right-[calc(var(--in)-1px)] size-9" style={{ top: GAP - 1 }} aria-label="Close">
                <XIcon />
              </Button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
