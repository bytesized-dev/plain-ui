"use client"

import * as React from "react"

import { ResponseBars, type ResponseCheck } from "@/components/ui/response-bars"

const CHECKS: ResponseCheck[] = Array.from({ length: 32 }, (_, n) => ({
  id: `c${n}`,
  ms: n === 11 ? null : n === 10 ? 612 : n === 12 ? 388 : Math.round(46 + 22 * Math.sin(n * 1.7) + 14 * Math.sin(n * 0.6) + (n % 5) * 5),
  when: `09:${28 + n}`,
}))

export default function ResponseBarsDemo() {
  const n = React.useRef(0)
  return (
    <ResponseBars
      name="api.plainui.dev"
      checks={CHECKS}
      onCheck={async () => {
        await new Promise((done) => setTimeout(done, 600))
        n.current += 1
        return { id: `n${n.current}`, ms: [52, 341, 47, 63, 38, 71][n.current % 6], when: `10:${String(n.current).padStart(2, "0")}` }
      }}
    />
  )
}
