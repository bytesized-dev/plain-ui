"use client"

import * as React from "react"

import { ParleyTwoStep } from "@/components/parley/blocks/two-step"
import { ParleyMarkBar } from "@/components/parley/ui/mark"

/** The page between the password and the app. */
function ParleyTwoStepScreen(props: React.ComponentProps<typeof ParleyTwoStep>) {
  return (
    <main className="flex min-h-dvh flex-col bg-page pb-6">
      <ParleyMarkBar />
      <div className="grid flex-1 place-items-center px-4 py-10">
        <ParleyTwoStep {...props} />
      </div>
    </main>
  )
}

export { ParleyTwoStepScreen }
