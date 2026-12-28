"use client"

import * as React from "react"

import { APPEARANCE_KEY as KEY } from "@/components/parley/app/appearance-script"

function watch(change: () => void) {
  const observer = new MutationObserver(change)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
  return () => observer.disconnect()
}

function setDark(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark)
  document.documentElement.style.colorScheme = dark ? "dark" : "light"
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}")
    localStorage.setItem(KEY, JSON.stringify({ ...saved, mode: dark ? "dark" : "light" }))
  } catch {}
}

/** Whether the page is dark, and how to change it. It is kept in the browser. */
export function useDark() {
  const dark = React.useSyncExternalStore(watch, () => document.documentElement.classList.contains("dark"), () => false)
  return [dark, setDark] as const
}
