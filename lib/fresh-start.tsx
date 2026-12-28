"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"

import { useAhead } from "@/lib/use-ahead"

/*
 * The page that was left is hidden together with the button that was pressed on
 * it. Safari then goes on from that button, and Tab finds nothing any more. The
 * focus goes here for a moment, so Tab starts at the top of the new page.
 * The pages that are likely next load ahead from here too.
 */
export function FreshStart({ home, quietInFrame }: { /** The first page of the app. Only addresses under it load ahead. */ home: string; /** A page inside another page leaves the focus to that page. */ quietInFrame?: boolean }) {
  const start = React.useRef<HTMLSpanElement>(null)
  const pathname = usePathname()
  useAhead(useRouter(), pathname, home)
  React.useEffect(() => {
    if (quietInFrame && window.self !== window.top) return
    const frame = requestAnimationFrame(() => {
      const active = document.activeElement
      if (active && active !== document.body && active.getClientRects().length > 0) return
      start.current?.focus({ preventScroll: true })
      start.current?.blur()
    })
    return () => cancelAnimationFrame(frame)
  }, [pathname, quietInFrame])
  return <span ref={start} tabIndex={-1} className="sr-only" />
}
