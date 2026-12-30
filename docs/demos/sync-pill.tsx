"use client"

import * as React from "react"

import { Switch } from "@/components/ui/switch"
import { SyncPill } from "@/components/ui/sync-pill"

const CHANGES = [
  { id: "1", name: "Ash bowl", what: "New price", picture: "/photos/ash-bowl.webp" },
  { id: "2", name: "Three vases", what: "2 photos", picture: "/photos/three-vases.webp" },
  { id: "3", name: "Tea set", what: "Sold out", picture: "/photos/tea-set.webp" },
]

export default function SyncPillDemo() {
  const [online, setOnline] = React.useState(false)
  const [changes, setChanges] = React.useState(CHANGES)
  return (
    <div className="flex h-[260px] w-full flex-col items-center justify-between">
      <SyncPill online={online} changes={changes} onSend={() => new Promise<void>((done) => setTimeout(done, 650))} onDone={() => setChanges([])} />
      <label className="flex items-center gap-2.5 text-[13px] text-ink-2">
        Network
        <Switch
          checked={online}
          onCheckedChange={(on) => {
            setOnline(on)
            if (!on) setChanges(CHANGES)
          }}
        />
      </label>
    </div>
  )
}
