"use client"

import { OpenHours } from "@/components/ui/open-hours"

export function WeekendOnly() {
  return (
    <OpenHours defaultValue={Array.from({ length: 7 }, (_, n) => ({ from: 10, to: 17, open: n > 4 }))} onChange={() => {}} />
  )
}

export function SaveFails() {
  return (
    <OpenHours defaultValue={Array.from({ length: 7 }, (_, n) => ({ from: 9, to: 17, open: n < 5 }))} onChange={async () => ({ error: "You are offline. Your old hours still count." })} />
  )
}
