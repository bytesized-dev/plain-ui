"use client"

import * as React from "react"

/*
 * What this visitor answered on the website, by page. It stays in this tab of their browser and goes nowhere, so the last
 * page can show it and the line at the top can fill.
 */
export type Visit = Record<string, string>
const KEY = "parley-visit"
const NONE: Visit = {}
let now: Visit | undefined
const watchers = new Set<() => void>()

function read() {
  if (now) return now
  try {
    const found: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "{}")
    now = found && typeof found === "object" ? Object.fromEntries(Object.entries(found).filter(([, one]) => typeof one === "string")) : NONE
  } catch {
    now = NONE
  }
  return now
}
function write(next: Visit) {
  now = next
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* A browser that keeps nothing still counts until the page is closed. */
  }
  watchers.forEach((tell) => tell())
}
const watch = (tell: () => void) => (watchers.add(tell), () => void watchers.delete(tell))

/** What they said so far, and how to keep one more. An empty text takes it back. */
export function useVisit() {
  const visit = React.useSyncExternalStore(watch, read, () => NONE)
  const say = React.useCallback((page: string, text: string) => {
    const next = { ...read() }
    if (text.trim()) next[page] = text.slice(0, 200)
    else delete next[page]
    if (next[page] !== read()[page]) write(next)
  }, [])
  return [visit, say] as const
}

/* Where someone was going when they signed up, such as a plan or a template. The questions after a new account come first. */
const NEXT = "parley-next"
export const keepNext = (href?: string) => {
  try {
    if (href) sessionStorage.setItem(NEXT, href)
    else sessionStorage.removeItem(NEXT)
  } catch {}
}
export const takeNext = () => {
  try {
    const href = sessionStorage.getItem(NEXT)
    sessionStorage.removeItem(NEXT)
    return href ?? undefined
  } catch {
    return undefined
  }
}
