"use client"

import * as React from "react"

import { followLink } from "@/lib/block-utils"
import { cn } from "@/lib/utils"
import { ChevronsUpDownIcon } from "@/components/icons/chevrons-up-down"
import { LogOutIcon } from "@/components/icons/log-out"
import { MenuIcon } from "@/components/icons/menu"
import { SearchIcon } from "@/components/icons/search"
import { MoonIcon } from "@/components/icons/moon"
import { SunIcon } from "@/components/icons/sun"
import { parleyLook, stageLook } from "@/components/parley/look"
import { ParleyAvatar } from "@/components/parley/ui/avatar"
import { ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyMark } from "@/components/parley/ui/mark"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuSeparator, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"

type ParleyNavItem = { id: string; label: string; href: string; icon?: React.ReactNode; /** At the end, such as how many forms are in it. */ count?: number }

type SidebarProps = {
  items: ParleyNavItem[]
  /** The id of the page that is open. */
  active?: string
  homeHref: string
  /** The spaces, with a button beside their name. */
  spaces?: ParleyNavItem[]
  spacesAction?: React.ReactNode
  /** Over the account, such as how much of the plan is used. */
  note?: React.ReactNode
  account?: React.ReactNode
  onNavigate?: (href: string) => void
  /** Opens the search. Ctrl or ⌘ with K is yours to listen for. */
  onSearch?: () => void
}

/** The dark panel beside every page. On a phone it is a bar at the top, with the same list behind its button. */
function ParleySidebar({ className, ...props }: SidebarProps & { className?: string }) {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <div className={cn(stageLook, "m-3 me-0 hidden w-[248px] shrink-0 rounded-[20px] md:flex", className)}>
        <Panel {...props} />
      </div>
      <div className={cn(stageLook, "flex h-14 shrink-0 items-center justify-between px-3 md:hidden")}>
        <a href={props.homeHref} onClick={(event) => followLink(event, props.homeHref, props.onNavigate)} className="flex rounded-[10px] p-1.5 focus-ring">
          <ParleyMark className="text-[16px]" />
        </a>
        <div className="flex">
          {props.onSearch && (
            <ParleyIconButton label="Search" size="lg" onClick={props.onSearch}>
              <SearchIcon className="size-5!" />
            </ParleyIconButton>
          )}
          <ParleyIconButton label="Open the menu" size="lg" onClick={() => setOpen(true)}>
            <MenuIcon className="size-5!" />
          </ParleyIconButton>
        </div>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          aria-describedby={undefined}
          className={cn(parleyLook, stageLook, "w-[300px] max-w-[86vw] gap-0 border-0 p-0 md:hidden")}
          /* Any link in it closes it, the ones in the menu of the account too. */
          onClick={(event) => (event.target as Element).closest("a[href]") && setOpen(false)}
        >
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <Panel
            {...props}
            /* The bar has it already. */
            onSearch={undefined}
          />
        </SheetContent>
      </Sheet>
    </>
  )
}

function Panel({ items, active, homeHref, spaces, spacesAction, note, account, onNavigate, onSearch }: SidebarProps) {
  const list = (all: ParleyNavItem[]) => (
    <ul className="grid gap-0.5">
      {all.map((item) => (
        <li key={item.id}>
          <a
            href={item.href}
            aria-current={item.id === active ? "page" : undefined}
            onClick={(event) => followLink(event, item.href, onNavigate)}
            className="flex min-h-10 items-center gap-2.5 rounded-[10px] px-3 text-ink-2 transition-colors hover:bg-hover hover:text-ink focus-ring aria-[current=page]:bg-raised aria-[current=page]:font-medium aria-[current=page]:text-ink md:min-h-9 [&_svg]:size-[17px] [&_svg]:shrink-0"
          >
            {item.icon}
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.count !== undefined && <span className="text-[12.5px] text-ink-3 tabular-nums">{item.count}</span>}
          </a>
        </li>
      ))}
    </ul>
  )
  return (
    <nav aria-label="Main" className="flex h-full min-h-0 w-full min-w-0 flex-col">
      <a href={homeHref} onClick={(event) => followLink(event, homeHref, onNavigate)} className="mx-3 mt-[9px] mb-3 flex w-fit rounded-[10px] p-1.5 focus-ring md:mt-4">
        <ParleyMark className="text-[16px] md:text-[17px]" />
      </a>
      {onSearch && (
        <button type="button" onClick={onSearch} aria-keyshortcuts="Control+K Meta+K" className="mx-3 mb-3 flex min-h-10 shrink-0 cursor-pointer items-center gap-2.5 rounded-[10px] border border-line px-3 text-start text-ink-2 hover:bg-hover hover:text-ink focus-ring">
          <SearchIcon aria-hidden className="size-4" />
          <span className="flex-1">Search</span>
          <kbd aria-hidden className="font-[inherit] text-[12px] text-ink-3">Ctrl K</kbd>
        </button>
      )}
      <div className="grid min-h-0 flex-1 content-start gap-6 overflow-y-auto px-3 pt-1 pb-4">
        {list(items)}
        {spaces && (
          <section aria-label="Spaces">
            <div className="flex h-8 items-center justify-between ps-3">
              <h2 className="text-[12.5px] font-medium text-ink-3">Spaces</h2>
              {spacesAction}
            </div>
            {list(spaces)}
          </section>
        )}
      </div>
      {note && <div className="mx-3 mb-3 shrink-0 rounded-[14px] bg-fill p-3.5">{note}</div>}
      {account && <div className="shrink-0 border-t border-line p-3">{account}</div>}
    </nav>
  )
}

/** Who is signed in, with light or dark and the way out. */
function ParleyAccountMenu({ name, detail, links = [], dark, onDarkChange, onNavigate, onSignOut }: { name: string; /** Under the name, such as the organization. */ detail?: string; links?: { label: string; /** A page, or leave it out and give `onSelect`. */ href?: string; onSelect?: () => void; icon?: React.ReactNode; /** Marks it, such as news that nobody read. */ fresh?: boolean }[]; dark?: boolean; onDarkChange?: (dark: boolean) => void; onNavigate?: (href: string) => void; onSignOut?: () => void }) {
  return (
    <ParleyMenu>
      <ParleyMenuTrigger aria-label={`Account of ${name}`} className="flex w-full min-w-0 items-center gap-2.5 rounded-[10px] p-1.5 text-start hover:bg-hover focus-ring data-[state=open]:bg-hover">
        <ParleyAvatar name={name} size="sm" />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate font-medium">{name}</span>
          {detail && <span className="block truncate text-[12.5px] text-ink-2">{detail}</span>}
        </span>
        <ChevronsUpDownIcon aria-hidden play="none" className="size-4 shrink-0 text-ink-3" />
      </ParleyMenuTrigger>
      <ParleyMenuContent side="top" align="start" collisionPadding={10} className="w-56">
        {links.map(({ label, href, onSelect, icon, fresh }) => {
          const mark = fresh && <span className="ms-auto size-2 rounded-full bg-brand forced-colors:bg-[CanvasText]"><span className="sr-only">, not read yet</span></span>
          return href ? (
            <ParleyMenuItem key={label} asChild>
              <a href={href} onClick={(event) => followLink(event, href, onNavigate)}>
                {icon}
                {label}
                {mark}
              </a>
            </ParleyMenuItem>
          ) : (
            <ParleyMenuItem key={label} onSelect={onSelect}>
              {icon}
              {label}
              {mark}
            </ParleyMenuItem>
          )
        })}
        {onDarkChange && (
          <ParleyMenuItem
            onSelect={(event) => {
              /* Stays open, so the change can be seen and undone. */
              event.preventDefault()
              onDarkChange(!dark)
            }}
          >
            {dark ? <SunIcon /> : <MoonIcon />}
            {dark ? "Use light mode" : "Use dark mode"}
          </ParleyMenuItem>
        )}
        {onSignOut && (
          <>
            <ParleyMenuSeparator />
            <ParleyMenuItem onSelect={onSignOut}>
              <LogOutIcon />
              Sign out
            </ParleyMenuItem>
          </>
        )}
      </ParleyMenuContent>
    </ParleyMenu>
  )
}

export { ParleyAccountMenu, ParleySidebar, type ParleyNavItem }
