"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { SetupSteps } from "@/components/ui/setup-steps"

export function StepsFromServer() {
  const [done, setDone] = useState(["domain"])
  return (
    <div className="grid w-full max-w-[360px] justify-items-center gap-3">
      <SetupSteps
        title="Connect your shop"
        steps={[
          { id: "domain", title: "Point your domain", text: "Add one record where you bought it.", action: "Check it" },
          { id: "product", title: "Add a product", text: "A name, a price and a photo are enough.", action: "Add product" },
          { id: "test", title: "Place a test order", text: "No money moves.", action: "Place order" },
        ]}
        done={done}
        onDo={(step) => setDone((all) => [...all, step.id])}
      />
      <Button variant="ghost" onClick={() => setDone(["domain"])}>
        Start again
      </Button>
    </div>
  )
}

export function StepFails() {
  return (
    <SetupSteps
      steps={[
        { id: "email", title: "Confirm your email", text: "Open the link we sent you, then come back.", action: "I did it" },
        { id: "photo", title: "Add a photo", text: "So people know who wrote to them.", action: "Add photo" },
      ]}
      onDo={async (step) => {
        await new Promise((next) => setTimeout(next, 600))
        if (step.id === "email") return { error: "We have not seen it yet. Try again in a minute." }
      }}
    />
  )
}
