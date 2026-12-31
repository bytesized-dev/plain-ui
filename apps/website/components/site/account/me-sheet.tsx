"use client";

import { LogOutIcon } from "@/components/icons/log-out";
import { useCloseOnLeave } from "@/components/site/leave";
import { ProBadge } from "@/components/site/pro-badge";
import { Drawer, DrawerBody, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { FacePicture, useFace } from "./face";
import { rowsFor, RowLink, useMe, useSignOut, type MenuProps } from "./me-rows";

const ROW = "flex min-h-12 w-full cursor-pointer items-center gap-3.5 rounded-xl px-3 text-start text-[16px] text-ink transition-colors hover:bg-hover active:bg-hover focus-ring-inset [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:text-ink-2";

/**
 * What the picture in the header opens on a phone: a sheet from the bottom, as wide as the screen and under the thumb.
 * nav-account.tsx loads it when someone reaches for it. The theme has its button in the bar, so it is not here.
 */
export function MeSheet({ pro, free, open, onClose, button }: MenuProps) {
  const me = useMe();
  const face = useFace();
  const leave = useSignOut();
  useCloseOnLeave(open !== false, onClose);
  return (
    /* The dialog in it already holds the page behind. The other ways of the drawer move the page itself in Safari, and with it the bar at the top. */
    <Drawer open={open !== false} onOpenChange={(next) => !next && onClose()} noBodyStyles repositionInputs={false}>
      <DrawerContent
        data-silent
        /* Marked text would stop the sheet from following a mouse. */
        className="max-w-none select-none"
        aria-describedby={undefined}
        /* By itself the focus skips links, and would start on Sign out. */
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).querySelector("a")?.focus({ preventScroll: true });
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          if (document.activeElement === document.body) button.current?.focus({ preventScroll: true });
        }}
      >
        <DrawerTitle className="sr-only">Your account</DrawerTitle>
        <DrawerBody className="px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="flex min-h-14 items-center gap-3.5 px-3">
            <FacePicture face={face} className="size-11 text-[16px]" />
            {me ? (
              <div className="grid min-w-0 gap-0.5">
                {me.name && <p className="truncate text-[16px] font-medium">{me.name}</p>}
                <p className={cn("truncate text-[14px]", me.name && "text-ink-2")}>{me.email}</p>
              </div>
            ) : (
              <div className="grid gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-40" />
              </div>
            )}
            {pro && <ProBadge name className="ms-auto" />}
          </div>
          <ul className="mt-3 border-t border-line pt-2">
            {rowsFor({ pro, free }).map(({ href, label, Icon }) => (
              <li key={href}>
                {/* A mouse would take the link along instead of the sheet. */}
                <RowLink href={href} draggable={false} className={ROW}>
                  <Icon />
                  {label}
                </RowLink>
              </li>
            ))}
            <li>
              <button
                type="button"
                className={ROW}
                onClick={() => {
                  onClose();
                  void leave();
                }}
              >
                <LogOutIcon />
                Sign out
              </button>
            </li>
          </ul>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
