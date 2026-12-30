"use client"

import { QuietDial } from "@/components/ui/quiet-dial"

export function WholeHours() {
  return (
    <QuietDial step={60} defaultFrom={20 * 60} defaultTo={8 * 60} onChange={() => {}} />
  )
}

export function SaveFails() {
  return (
    <QuietDial onChange={async () => ({ error: "You are offline. Your old hours still count." })} />
  )
}
