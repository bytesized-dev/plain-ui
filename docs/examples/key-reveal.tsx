"use client"

import { KeyReveal } from "@/components/ui/key-reveal"

export function ReadOnlyKey() {
  return <KeyReveal name="Webhook secret" prefix="whsec_" secret="Qm4TzP8rWk2NbY6h" hideAfter={5} />
}

export function RollFails() {
  return (
    <KeyReveal
      name="Live key"
      prefix="live_"
      secret="Hn5VbR9cXt3KpJ7mWq2ZdF8y"
      onRoll={async () => {
        await new Promise((done) => setTimeout(done, 800))
        return { error: "Only an owner can make a new key." }
      }}
    />
  )
}
