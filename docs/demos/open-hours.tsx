"use client"

import { OpenHours } from "@/components/ui/open-hours"

export default function OpenHoursDemo() {
  return (
    <OpenHours
      defaultValue={[
        { from: 9, to: 18, open: true },
        { from: 9, to: 18, open: true },
        { from: 12, to: 21, open: true },
        { from: 9, to: 18, open: true },
        { from: 9, to: 22.5, open: true },
        { from: 10, to: 16, open: true },
        { from: 10, to: 16, open: false },
      ]}
      onChange={() => new Promise<void>((done) => setTimeout(done, 400))}
    />
  )
}
