"use client";

/* The button that opens the menu of the app shell on a small window, where there is no sidebar. */
import { useCallback, useRef, useState } from "react";

import { MenuIcon } from "@/components/icons/menu";
import { Button } from "@/components/ui/button";
import type { AppNav } from "@/lib/app-nav";
import { cn } from "@/lib/utils";

import { AppNavList } from "./app-sidebar";
import { LegalLine } from "./legal-line";
import { BAR } from "./main-nav";
import { OfferCard } from "./offer-card";
import { useCallOff, useOnDemand } from "./on-demand";

/* The phone menu comes when someone reaches for it. A wide window never needs it. */
const loadMenu = () => import("./phone-menu").then((m) => m.PhoneMenu);

/** The size of the logo in the bar of the app shell. */
export const MARK = "size-5";

export function AppMenu({ nav, themeRow }: { nav: AppNav; themeRow?: string }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const [PhoneMenu, want] = useOnDemand(loadMenu, close);
  useCallOff(open && !PhoneMenu, close);
  const button = useRef<HTMLButtonElement>(null);
  const [from, setFrom] = useState({ top: 0, right: 0 });
  return (
    <>
      <Button
        ref={button}
        variant="ghost"
        size="icon"
        className={cn(BAR, "lg:hidden")}
        aria-label="Menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onPointerEnter={want}
        onFocus={want}
        onClick={(e) => {
          /* Safari does not focus a button that is pressed, and closing the menu gives the focus back to it. */
          e.currentTarget.focus();
          const box = e.currentTarget.getBoundingClientRect();
          setFrom({ top: box.top, right: document.documentElement.clientWidth - box.right });
          want();
          setOpen(true);
        }}
      >
        <MenuIcon />
      </Button>
      {PhoneMenu && (
        <PhoneMenu open={open} onOpenChange={setOpen} from={from} button={button} library={[]} pages={[]} themeRow={themeRow} mark={MARK}>
          <div className="px-3 py-3">
            <AppNavList nav={nav} />
            <OfferCard className="mt-4" />
            <LegalLine className="mt-3 border-t border-line px-2.5 pt-2" />
          </div>
        </PhoneMenu>
      )}
    </>
  );
}
