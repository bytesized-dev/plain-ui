"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"
import { ChevronDownIcon } from "@/components/icons/chevron-down"
import { paths } from "@/components/parley/app/paths"
import { THEMES } from "@/components/parley/app/themes"
import { SITE_GROUPS, SITE_PAGES, sitePath, type SitePage } from "@/components/parley/site/pages"
import { bigButton, room, voice } from "@/components/parley/site/parts"
import { useVisit } from "@/components/parley/site/visit"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyMark } from "@/components/parley/ui/mark"
import { themeStyle } from "@/components/parley/ui/theme"

const signUp = `${paths.signIn}?step=sign-up`
/** Signs up first, and then goes on there. Someone who is in already goes there at once. */
const signUpTo = (href: string) => `${signUp}&next=${encodeURIComponent(href)}`
const numberOf = (page: SitePage) => SITE_PAGES.indexOf(page) + 1

/** Around every page of the website: the bar with its menu, the line that fills with each answer, and the end. */
function ParleySiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [visit] = useVisit()
  const [open, setOpen] = React.useState<(typeof SITE_GROUPS)[number] | "all">()
  const [at, setAt] = React.useState(pathname)
  const bar = React.useRef<HTMLElement>(null)
  const opener = React.useRef<HTMLElement>(null)
  /* A link in the menu brings another page, and the menu is done. */
  if (at !== pathname) {
    setAt(pathname)
    setOpen(undefined)
  }
  const said = SITE_PAGES.filter((one) => visit[one.id]).length
  /* On the page about looks, the whole page wears the one that was picked. */
  const worn = pathname === sitePath("looks") ? THEMES.find((one) => one.name === visit.looks) : undefined

  function close(back = false) {
    setOpen(undefined)
    if (back) opener.current?.focus()
  }
  function toggle(event: React.MouseEvent<HTMLElement>, what: typeof open) {
    opener.current = event.currentTarget
    setOpen(open === what ? undefined : what)
  }

  React.useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && close(true)
    const onPointerDown = (event: PointerEvent) => !bar.current?.contains(event.target as Node) && close()
    const wide = window.matchMedia("(min-width: 64rem)")
    const grew = () => close()
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("pointerdown", onPointerDown)
    wide.addEventListener("change", grew)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("pointerdown", onPointerDown)
      wide.removeEventListener("change", grew)
    }
  }, [open])
  /* The list fills a phone, so the page under it waits. */
  React.useEffect(() => {
    if (open !== "all") return
    document.documentElement.style.overflow = "hidden"
    return () => void (document.documentElement.style.overflow = "")
  }, [open])

  return (
    <div style={worn && themeStyle(worn)} className="flex min-h-dvh flex-col bg-page transition-colors duration-500 motion-reduce:transition-none">
      <a href="#page" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-surface focus:px-4 focus:py-2.5">Skip to the page</a>
      <header
        ref={bar}
        onBlur={(event) => event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node) && close()}
        className="sticky top-0 z-40 bg-page"
      >
        <div className="relative flex h-14 items-center justify-between gap-4 px-4.5 md:h-24 md:px-[30px]">
          <Link href={sitePath()} className="flex rounded-[8px] focus-ring">
            <ParleyMark className="text-[16px] md:text-[17px]" />
          </Link>
          <nav aria-label="Website" className="absolute start-1/2 flex -translate-x-1/2 items-center gap-1 max-lg:hidden rtl:translate-x-1/2">
            {SITE_GROUPS.map((group) => (
              <ParleyButton key={group} kind="quiet" aria-expanded={open === group} aria-controls="site-menu" onClick={(event) => toggle(event, group)} className="text-[15px]">
                {group}
                <ChevronDownIcon aria-hidden play="none" className={cn("size-3.5 transition-transform motion-reduce:transition-none", open === group && "rotate-180")} />
              </ParleyButton>
            ))}
            <ParleyButton asChild kind="quiet" className="text-[15px]"><Link href={sitePath("prices")} aria-current={pathname === sitePath("prices") ? "page" : undefined}>Prices</Link></ParleyButton>
          </nav>
          <div className="flex items-center gap-1.5">
            <ParleyButton asChild kind="quiet" className="text-[15px] max-sm:hidden"><Link href={paths.signIn}>Log in</Link></ParleyButton>
            <ParleyButton asChild className="text-[15px]"><Link href={signUp}>Make a form</Link></ParleyButton>
            <ParleyButton kind="quiet" aria-expanded={open === "all"} aria-controls="site-menu" onClick={(event) => toggle(event, "all")} className="px-3 text-[15px] lg:hidden">Menu</ParleyButton>
          </div>
        </div>
        {/* The website is a form too, so it shows how far someone is. */}
        <div role="progressbar" aria-label={`${said} of ${SITE_PAGES.length} questions of this website answered`} aria-valuemin={0} aria-valuemax={SITE_PAGES.length} aria-valuenow={said} className="h-[3px] bg-fill">
          <div style={{ width: `${(said / SITE_PAGES.length) * 100}%` }} className="h-full bg-brand transition-[width] duration-700 ease-plain motion-reduce:transition-none" />
        </div>
        {open && <Menu open={open} here={pathname} visit={visit} onGo={() => close()} />}
      </header>
      {open && <div aria-hidden className="fixed inset-0 z-30 bg-(--overlay) animate-in fade-in-0 duration-200 max-lg:hidden" />}
      <main id="page" tabIndex={-1} inert={open === "all" || undefined} className="flex-1 outline-none">{children}</main>
      <Foot inert={open === "all" || undefined} />
    </div>
  )
}

function Menu({ open, here, visit, onGo }: { open: string; here: string; visit: Record<string, string>; onGo: () => void }) {
  const all = open === "all"
  const pages = all ? SITE_PAGES : SITE_PAGES.filter((one) => one.group === open)
  const [shown, setShown] = React.useState<string>()
  const look = pages.find((one) => one.id === shown) ?? pages.find((one) => sitePath(one.id) === here) ?? pages[0]
  return (
    <div id="site-menu" className="absolute inset-x-0 top-full z-10 border-b border-line bg-page animate-in fade-in-0 duration-200 max-lg:h-[calc(100dvh-59px)] max-lg:overflow-y-auto max-md:h-[calc(100dvh-59px)] md:max-lg:h-[calc(100dvh-99px)]">
      <div className={cn(room, "grid gap-10 py-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:py-10")}>
        <ul className="grid content-start gap-1 lg:gap-2">
          {pages.map((one) => (
            <li key={one.id}>
              <Link
                href={sitePath(one.id)}
                aria-current={here === sitePath(one.id) ? "page" : undefined}
                onClick={(event) => event.metaKey || event.ctrlKey || onGo()}
                onPointerEnter={() => setShown(one.id)}
                onFocus={() => setShown(one.id)}
                className="grid grid-cols-[28px_minmax(0,1fr)] rounded-[14px] px-2 py-2.5 hover:bg-hover focus-ring lg:px-3 lg:py-3.5"
              >
                <span aria-hidden className="pt-1 text-[14px] font-semibold text-brand tabular-nums">{numberOf(one)}</span>
                <span className="min-w-0">
                  <span className={cn(voice, "block text-[24px] leading-tight lg:text-[30px]")}>{one.name}</span>
                  <span className="mt-1 block text-[15px] wrap-anywhere text-ink-2">{visit[one.id] ? `You said: ${visit[one.id]}` : one.about}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {all ? (
          <div className="flex gap-2 pb-6 sm:hidden"><ParleyButton asChild kind="outline" className="h-12 flex-1"><Link href={paths.signIn}>Log in</Link></ParleyButton></div>
        ) : (
          <div aria-hidden style={themeStyle(THEMES.find((one) => one.id === look.theme)!)} className="flex min-h-64 flex-col justify-end rounded-[20px] p-7 transition-colors duration-300">
            <span className="text-[15px] font-semibold text-brand">{numberOf(look)}</span>
            <span className="mt-2 text-[34px] leading-[1.1] font-medium tracking-[-0.02em] text-balance">{look.ask}</span>
          </div>
        )}
      </div>
    </div>
  )
}

/** The end of every page is the last page of a form: thank you, a way on, and who made it. */
function Foot(props: React.ComponentProps<"footer">) {
  return (
    <footer className="mt-24 overflow-hidden bg-(--stage) text-[#f4f1f5] md:mt-32" {...props}>
      <div className={cn(room, "pt-16 md:pt-24")}>
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <h2 className={cn(voice, "text-[clamp(36px,5vw,68px)] leading-[1.02]")}>Now ask yours.</h2>
            <p className="mt-4 max-w-[38ch] text-[18px] leading-relaxed text-[#c9c1cc]">Make a form today and read the first answer tonight. Free up to 100 answers a month.</p>
            <ParleyButton asChild className={cn(bigButton, "mt-8 bg-[#f4f1f5] text-[#2a222b] hover:bg-white")}><Link href={signUp}>Make a form</Link></ParleyButton>
          </div>
          <nav aria-label="All pages" className="grid grid-cols-2 gap-8 text-[16px] sm:grid-cols-3">
            {SITE_GROUPS.map((group) => (
              <div key={group}>
                <h3 className="text-[#a8a0ab]">{group}</h3>
                <ul className="mt-3 grid gap-1">
                  {SITE_PAGES.filter((one) => one.group === group).map((one) => <li key={one.id}><FootLink href={sitePath(one.id)}>{one.name}</FootLink></li>)}
                  {group === "Make" && <li><FootLink href={signUpTo(paths.templates)}>Templates</FootLink></li>}
                  {group === "Read" && <li><FootLink href={sitePath("prices")}>Prices</FootLink></li>}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p aria-hidden className={cn(voice, "pointer-events-none mt-16 -mb-[0.2em] text-[clamp(84px,23vw,360px)] leading-[0.9] font-semibold tracking-[-0.06em] whitespace-nowrap text-[#3a2f3c] select-none before:content-['Plain_UI'] md:mt-20")} />
      </div>
    </footer>
  )
}
const FootLink = (props: React.ComponentProps<typeof Link>) => <Link className="inline-flex min-h-8 items-center rounded-[6px] underline-offset-4 hover:underline focus-ring" {...props} />

export { ParleySiteFrame, signUp, signUpTo }
