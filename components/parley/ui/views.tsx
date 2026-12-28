"use client"

import * as React from "react"

import { ParleySegment } from "@/components/parley/ui/segment"

/** The views of a page, in a bar at its top. On a phone the bar scrolls, and the open view is always in sight. */
function ParleyViews<T extends string>({ options, value, onValueChange, label = "Show" }: { options: { value: T; label: string }[]; value: T; onValueChange: (value: T) => void; label?: string }) {
  const bar = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const [box, open] = [bar.current, bar.current?.querySelector<HTMLElement>("[aria-checked=true]")]
    if (box && open) box.scrollLeft += open.getBoundingClientRect().left - box.getBoundingClientRect().left - (box.clientWidth - open.clientWidth) / 2
  }, [value])
  return (
    <div ref={bar} className="overflow-x-auto border-b border-line p-2 lg:px-4">
      <ParleySegment label={label} className="w-max" options={options} value={value} onValueChange={onValueChange} />
    </div>
  )
}

export { ParleyViews }
