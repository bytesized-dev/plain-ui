"use client"

import { ResponseBars } from "@/components/ui/response-bars"

export function OnlyLook() {
  return (
    <ResponseBars name="Checkout" slow={80} checks={Array.from({ length: 24 }, (_, n) => ({ id: `c${n}`, ms: 40 + ((n * 37) % 60), when: `${n}:00` }))} />
  )
}

export function CheckFails() {
  return (
    <ResponseBars name="Search" checks={Array.from({ length: 20 }, (_, n) => ({ id: `c${n}`, ms: 60 + ((n * 23) % 40), when: `${n}:00` }))} onCheck={async () => ({ error: "You can check again in a minute." })} />
  )
}
