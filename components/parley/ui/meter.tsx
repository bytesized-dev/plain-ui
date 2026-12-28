"use client"

import { Meter, MeterLabel, MeterTrack } from "@/components/ui/meter"

/** How much of something is used. It turns amber at 80 percent and red when it is full. */
function ParleyMeter({ label, used, limit, unit = "", hint, goal = false, className }: { label: string; used: number; limit: number; unit?: string; hint?: React.ReactNode; /** Full is what you want, so it stays in one colour. */ goal?: boolean; className?: string }) {
  const part = limit > 0 ? used / limit : 1
  const words = `${used.toLocaleString("en-US")} of ${limit.toLocaleString("en-US")}${unit && ` ${unit}`}`
  return (
    <Meter value={Math.min(used, limit)} max={limit || 1} aria-valuetext={words} className={className}>
      <MeterLabel className="font-medium">{label}</MeterLabel>
      <span className="text-end text-[13px] text-ink-2 tabular-nums">{words}</span>
      <MeterTrack tone={goal ? "default" : part >= 1 ? "danger" : part >= 0.8 ? "warn" : "default"} className="h-2 data-[tone=default]:*:bg-brand" />
      {hint && <p className="col-span-2 text-[13px] text-ink-2">{hint}</p>}
    </Meter>
  )
}

export { ParleyMeter }
