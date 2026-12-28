"use client"

import * as React from "react"

import { useFollowed, useLatest } from "@/lib/block-hooks"
import { attempt, type SaveAnswer } from "@/lib/block-utils"

/** Shows a new value at once, and puts the old one back when it was not saved. */
export function useSaved<T>(value: T, onSave: (value: T) => SaveAnswer) {
  const [saving, setSaving] = React.useState(0)
  const [shown, setShown] = useFollowed(value, saving > 0)
  const [error, setError] = React.useState("")
  const newest = React.useRef(0)
  const kept = useLatest(() => value)

  async function save(next: T) {
    const mine = ++newest.current
    setShown(next)
    setError("")
    setSaving((n) => n + 1)
    const done = await attempt(() => onSave(next), "It was not saved. Try again.")
    setSaving((n) => n - 1)
    if (done.ok || mine !== newest.current) return done.ok
    /* Back to what is saved, not to an earlier change that was not. */
    setShown(kept())
    setError(done.message)
    return false
  }
  return { shown, error, save }
}
