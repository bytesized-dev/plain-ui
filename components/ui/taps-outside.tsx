"use client"

import * as React from "react"

/* Gives `ref` the element too, and answers what to run when the element goes. */
function hand<T>(ref: React.Ref<T> | undefined, node: T) {
  if (typeof ref === "function") return ref(node) ?? (() => void ref(null))
  if (ref) ref.current = node
  return () => {
    if (ref) ref.current = null
  }
}

/*
 * Radix closes a popup on the click that a tap outside ends in. Safari sends no click for a tap where nothing
 * listens for one. While a menu is open Radix switches off the page behind it, so a tap lands on <html>, where
 * nothing does, and the menu would stay open. So <html> listens while a popup is open. Answers how to stop.
 */
function hearTaps(page: Document) {
  const heard = () => {}
  page.documentElement.addEventListener("click", heard)
  return () => page.documentElement.removeEventListener("click", heard)
}

/** A ref for a popup that closes on a tap outside. Dialogs and popovers have this from portal-container.tsx. */
function useTapsOutside<T extends HTMLElement>(ref?: React.Ref<T>) {
  return React.useCallback(
    (node: T | null) => {
      if (!node) return
      const done = hand(ref, node)
      const stop = hearTaps(node.ownerDocument)
      return () => {
        stop()
        done()
      }
    },
    [ref]
  )
}

export { hand, hearTaps, useTapsOutside }
