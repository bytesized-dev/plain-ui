"use client"

import * as React from "react"

/* Said here, because an app without the types of Node does not know it. The build puts the value in. */
declare const process: { env: { NODE_ENV?: string } }

/* This many links of the navigation load by themselves. Any other one waits until someone reaches for it. */
const MOST = 6

/* A file, an answer of your server, or a link that signs someone out. Asking for one ahead costs data, or does something. */
const NOT_A_PAGE = /\/api\/|\/(sign|log)-?out(\/|$)|\.\w+$/i

/** On a connection where every request counts, or with none, nothing loads ahead. */
function sparing() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
  return !navigator.onLine || !!connection?.saveData || !!connection?.effectiveType?.includes("2g")
}

/** The address a link leads to, if that is another page of the app. */
function pageOf(link: HTMLAnchorElement, home: string, here: string) {
  const path = link.pathname
  if (link.origin !== location.origin || !link.getAttribute("href")?.startsWith("/")) return
  if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return
  if (path === here || !`${path}/`.startsWith(home === "/" ? home : `${home}/`) || NOT_A_PAGE.test(path)) return
  return path + link.search
}

/**
 * Loads the pages of an app before someone opens them, as the Link of Next.js
 * does. The links here are plain ones that hand a click to the router, so
 * nothing else would. The first ones in the navigation load one by one when the
 * page is quiet, and any other when it is pointed at, touched or reached with
 * Tab. The router keeps what it has, so asking twice sends nothing.
 */
export function useAhead(
  router: { prefetch: (href: string) => void },
  /** The page that is open, from `usePathname`. The one of `location` has the base path of the site in it, and the links do not. */
  here: string,
  /** The first page of the app. Only addresses under it load ahead. */
  home: string
) {
  const idle = React.useRef(new Set<string>())

  React.useEffect(() => {
    /* While developing, a page is only built when someone asks for it. */
    if (process.env.NODE_ENV === "development") return

    const reach = (event: Event) => {
      const link = event.target instanceof Element && event.target.closest("a")
      /* Between two parts of the same link nothing new is reached. */
      if (!link || link.contains((event as PointerEvent).relatedTarget as Node | null) || sparing()) return
      const page = pageOf(link, home, here)
      if (page) router.prefetch(page)
    }

    let wait = 1000
    let timer = setTimeout(function next() {
      if (idle.current.size >= MOST || sparing()) return
      for (const link of document.querySelectorAll<HTMLAnchorElement>("nav a, aside a")) {
        const page = link.getClientRects().length > 0 && pageOf(link, home, here)
        if (!page || idle.current.has(page)) continue
        idle.current.add(page)
        router.prefetch(page)
        timer = setTimeout(next, 150)
        return
      }
      /* On a slow phone the navigation is not there yet. Look again a few times, each after a longer wait. */
      if (idle.current.size === 0 && wait < 16_000) timer = setTimeout(next, (wait *= 2))
    }, wait)

    const events = ["pointerover", "touchstart", "focusin"] as const
    for (const name of events) document.addEventListener(name, reach, { passive: true })
    return () => {
      clearTimeout(timer)
      for (const name of events) document.removeEventListener(name, reach)
    }
  }, [router, home, here])
}
