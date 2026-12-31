import * as React from "react"

import { cn } from "@/lib/utils"

/** What a page says when there is nothing on it yet, with the button that starts it. */
function ParleyEmpty({ title, art, action, className, children }: { title: string; /** A drawing over the words. */ art?: React.ReactNode; action?: React.ReactNode; className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("grid justify-items-center gap-1.5 rounded-(--card-radius) border border-dashed border-line-strong px-4 py-14 text-center", className)}>
      {art && <div aria-hidden className="mb-3 h-24 w-36 overflow-hidden rounded-[14px]">{art}</div>}
      <p className="text-[16px] font-medium">{title}</p>
      {children && <p className="max-w-[46ch] text-pretty text-ink-2">{children}</p>}
      {action && <div className="mt-3 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  )
}

export { ParleyEmpty }
