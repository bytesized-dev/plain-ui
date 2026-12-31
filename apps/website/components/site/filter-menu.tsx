"use client";

import { useState } from "react";
import Link from "next/link";

import { CheckIcon } from "@/components/icons/check";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { ProductLogo } from "@/lib/product-logos";
import { cn } from "@/lib/utils";

import { PILL } from "./filter-row";
import { useCloseOnLeave } from "./leave";
import { LogoTile } from "./logo-tile";
import { ProBadge } from "./pro-badge";

type Choice<T extends string> = { id: T; label: string; /** It has a page of its own, so it is a link. */ href?: string; /** All of it comes with Pro. */ pro?: boolean; /** How many it has, shown in the list. */ count?: number; /** The one of a product. */ logo?: ProductLogo };

/** One choice from a list, as a pill in the row above the pictures. It goes in the `before` or the `after` of FilterRow. */
export function FilterMenu<T extends string>({ label, choices, picked, usual, onPick, align, className }: { /** What it chooses, for screen readers. */ label: string; choices: readonly Choice<T>[]; picked: T; /** With another one picked, the pill is filled, so a filter that is on shows. */ usual?: T; onPick?: (id: T) => void; align?: "start" | "end"; className?: string }) {
  const [open, setOpen] = useState(false);
  useCloseOnLeave(open, setOpen);
  const now = choices.find(({ id }) => id === picked);
  return (
    <DropdownMenu modal={false} open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger aria-label={`${label}: ${now?.label}`} className={cn(PILL, "group/menu gap-1 pe-2 sm:gap-1.5 sm:pe-2.5 text-ink hover:bg-fill data-[state=open]:bg-fill", usual !== undefined && picked !== usual && "border-line-strong bg-fill", className)}>
        {now?.logo && <LogoTile logo={now.logo} className="size-5" />}
        <span className="truncate">{now?.label}</span>
        <ChevronDownIcon play="none" className="size-3.5 shrink-0 text-ink-2 transition-transform duration-200 group-data-[state=open]/menu:rotate-180 motion-reduce:transition-none" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        className="max-h-[min(var(--radix-dropdown-menu-content-available-height),24rem)] min-w-44"
        /* Someone can be in the search already by the time it has faded out. */
        onCloseAutoFocus={(e) => document.activeElement !== document.body && e.preventDefault()}
      >
        <DropdownMenuRadioGroup value={picked} onValueChange={(id) => onPick?.(id as T)}>
          {choices.map(({ id, label, href, pro, count, logo }) =>
            href ? (
              <DropdownMenuItem key={id} asChild>
                <Link href={href} aria-current={id === picked ? "page" : undefined}>
                  {logo && <LogoTile logo={logo} className="size-5" />}
                  {label}
                  {pro && <ProBadge small />}
                  {count !== undefined && <> <span className="ms-auto ps-3 text-ink-2 tabular-nums">{count.toLocaleString("en")}</span></>}
                  {id === picked && <CheckIcon play="none" className="ms-auto text-ink!" />}
                </Link>
              </DropdownMenuItem>
            ) : (
              <DropdownMenuRadioItem key={id} value={id}>
                {logo && <LogoTile logo={logo} className="size-5" />}
                {label}
                {pro && <ProBadge small />}
                {count !== undefined && <> <span className="ms-auto ps-3 text-ink-2 tabular-nums">{count.toLocaleString("en")}</span></>}
              </DropdownMenuRadioItem>
            ),
          )}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
