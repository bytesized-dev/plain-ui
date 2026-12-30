"use client"

import { QuietDial } from "@/components/ui/quiet-dial"

export default function QuietDialDemo() {
  return (
    <QuietDial defaultFrom={21.5 * 60} defaultTo={6.75 * 60} onChange={() => new Promise<void>((done) => setTimeout(done, 400))} />
  )
}
