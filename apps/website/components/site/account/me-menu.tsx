"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { AppWindowIcon } from "@/components/icons/app-window";
import { BookmarkIcon } from "@/components/icons/bookmark";
import { CreditCardIcon } from "@/components/icons/credit-card";
import { DownloadIcon } from "@/components/icons/download";
import { KeyIcon } from "@/components/icons/key";
import { LockOpenIcon } from "@/components/icons/lock-open";
import { LogOutIcon } from "@/components/icons/log-out";
import { MoonIcon } from "@/components/icons/moon";
import { PlugIcon } from "@/components/icons/plug";
import { SettingsIcon } from "@/components/icons/settings";
import { SunIcon } from "@/components/icons/sun";
import { SparklesIcon } from "@/components/icons/sparkles";
import { UserIcon } from "@/components/icons/user";
import { useCloseOnLeave } from "@/components/site/leave";
import { useLook } from "@/components/site/look";
import { ProBadge } from "@/components/site/pro-badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { LANDING, NOTIFY } from "@/lib/accounts";
import { hrefOf } from "@/lib/addresses";
import { LIGHT_MODE } from "@/lib/light-mode";
import type { Mode } from "@/lib/look";
import { cn } from "@/lib/utils";

import type { Account } from "./api";
import { useFace } from "./face";
import { accountOnce, signOut } from "./who";

/*
 * Next moves to a tab of the page someone is on without telling the page (no hashchange), so
 * there this says it. The browser can't follow the link alone: Next would not know the
 * address, and Back from the next page would show the wrong one.
 */
function TabLink({ tab, onClick, ...props }: { tab: "profile" | "news" | "saved" | "pro" | "billing" | "downloads" | "settings" } & Omit<React.ComponentProps<"a">, "href">) {
  const href = `/account#${tab}`;
  const here = usePathname() === "/account";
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

/* Larger rows than a menu of the kit: it is the only one that is opened by pointing, and a phone has it too. On each row,
   and not as variants on the menu, which would add rules that every page of the site downloads. */
const ROW = "min-h-10 gap-3 rounded-xl px-3 text-[15px]";
const LINE = "-mx-2 my-2";

const THEMES = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
] as const;

/** Light and dark, side by side in one row. A pick keeps the menu open, so people see what it does. */
function ThemeRow() {
  const { mode, setMode } = useLook();
  const id = useId();
  return (
    <div role="none" className="flex min-h-10 items-center justify-between ps-3 pe-1 text-[15px] text-ink">
      <span id={id}>Theme</span>
      <DropdownMenuRadioGroup aria-labelledby={id} value={mode} onValueChange={(value) => setMode(value as Mode)} className="flex gap-0.5 rounded-full bg-fill p-[3px]">
        {THEMES.map(({ value, label, Icon }) => (
          <DropdownMenuRadioItem
            key={value}
            value={value}
            aria-label={label}
            data-tip={label}
            onSelect={(e) => e.preventDefault()}
            /* The raised one is picked, so it needs no tick. A thin line says where the mouse or the keyboard is, also on that one. */
            className="h-7 min-h-0 w-8 justify-center rounded-full p-0 aria-checked:bg-raised aria-checked:shadow-raised focus:shadow-[inset_0_0_0_1px_var(--ink-3)]! [&>span]:hidden aria-checked:[&>svg]:text-ink"
          >
            <Icon />
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </div>
  );
}

type Props = {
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

/**
 * What the picture in the header opens. nav-account.tsx loads it when someone reaches for it. It hangs from a span
 * over the buttons, so they stay where they are when this arrives. The page behind it still takes the mouse
 * (`modal`), or nothing would say that the mouse has left the button.
 */
export function MeMenu({ pro, free, open, onClose, button, buttons, labelledBy, onPointerEnter, onPointerLeave }: Props) {
  const [me, setMe] = useState<Account>();
  const face = useFace();
  const router = useRouter();
  const shown = open !== false;
  useCloseOnLeave(shown, onClose);
  /* Where the keyboard was when the mouse opened it, such as a field someone types in. It goes back there, or nowhere
     if it was nowhere (null). After a press or Escape it goes to the button (undefined). */
  const before = useRef<HTMLElement | null>(undefined);
  useEffect(() => {
    if (open === "press") before.current = undefined;
  }, [open]);
  useEffect(() => {
    let over = false;
    void accountOnce().then((account) => account && !over && setMe(account));
    return () => {
      over = true;
    };
    /* Another person can sign in in another tab. */
  }, [face?.letters, face?.picture]);
  return (
    <DropdownMenu modal={false} open={shown} onOpenChange={(next) => !next && onClose()}>
      <DropdownMenuTrigger asChild>
        <span aria-hidden className="pointer-events-none absolute inset-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        data-silent
        align="end"
        sideOffset={8}
        className="w-[272px] rounded-[20px] p-2"
        aria-labelledby={labelledBy}
        onFocus={(e) => {
          if (open === "over" && !e.currentTarget.contains(e.relatedTarget)) before.current = e.relatedTarget as HTMLElement | null;
        }}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        /* The buttons open and close it by themselves. */
        onInteractOutside={(e) => buttons.current?.contains(e.target as Node) && e.preventDefault()}
        onEscapeKeyDown={() => (before.current = undefined)}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          if (document.activeElement === document.body) (before.current === undefined ? button : before).current?.focus({ preventScroll: true });
        }}
      >
        {free && (
          <DropdownMenuItem asChild className={ROW}>
            {NOTIFY ? (
              <Link href="/notify">
                <LockOpenIcon />
                Get notified
              </Link>
            ) : (
              <Link href="/pricing">
                <LockOpenIcon />
                Unlock Pro
              </Link>
            )}
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild className={ROW}>
          <TabLink tab="profile">
            <UserIcon />
            Profile
          </TabLink>
        </DropdownMenuItem>
        {pro && (
          <DropdownMenuItem asChild className={ROW}>
            <TabLink tab="pro">
              <KeyIcon />
              License key
            </TabLink>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild className={ROW}>
          <TabLink tab="news">
            <SparklesIcon />
            What&apos;s new
          </TabLink>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={ROW}>
          <TabLink tab="saved">
            <BookmarkIcon />
            Saved
          </TabLink>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={ROW}>
          <TabLink tab="billing">
            <CreditCardIcon />
            Billing
          </TabLink>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={ROW}>
          <TabLink tab="downloads">
            <DownloadIcon />
            Downloads
          </TabLink>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={ROW}>
          <TabLink tab="settings">
            <SettingsIcon />
            Settings
          </TabLink>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={ROW}>
          <Link href={hrefOf("/docs/mcp")}>
            <PlugIcon />
            MCP server
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={ROW}>
          <Link href={LANDING}>
            <AppWindowIcon />
            Landing page
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          className={ROW}
          onSelect={async () => {
            if (!(await signOut())) return;
            if (["/account", "/library"].includes(window.location.pathname)) router.push("/");
            /* A visitor has the landing page at "/", and whoever joins there goes on to the library. */
            if (window.location.pathname === "/") {
              window.history.replaceState(null, "", "/");
              document.documentElement.removeAttribute("data-landing-open");
            }
          }}
        >
          <LogOutIcon />
          Sign out
        </DropdownMenuItem>
        {LIGHT_MODE && (
          <>
            <DropdownMenuSeparator className={LINE} />
            <ThemeRow />
          </>
        )}
        <DropdownMenuSeparator className={LINE} />
        <DropdownMenuLabel className="flex min-h-13 items-center gap-3 px-3 py-1.5 font-normal">
          {me ? (
            <span className="grid min-w-0 gap-0.5">
              {me.name && <span className="truncate text-[15px] font-medium text-ink">{me.name}</span>}
              <span className={cn("truncate text-[14px]", !me.name && "text-ink")}>{me.email}</span>
            </span>
          ) : (
            <span className="grid gap-2">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-3 w-36" />
            </span>
          )}
          {pro && <ProBadge name className="ml-auto" />}
        </DropdownMenuLabel>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
