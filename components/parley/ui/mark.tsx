import * as React from "react"

import { cn } from "@/lib/utils"
import { PlainMark } from "@/components/blocks/plain-mark"

/** The mark of the product. Put your own logo here, and every page of Parley has it. */
function ParleyMark({ name = "Plain UI", bare = false, className }: { name?: string; /** Only the mark, without the name beside it. */ bare?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-[17px] font-semibold tracking-[-0.02em]", className)}>
      <PlainMark className="size-[1.65em]" />
      <span className={cn(bare && "sr-only")}>{name}</span>
    </span>
  )
}

/** The top of a page outside the app, with the logo on the left. The logo stands where it does over the menu, so it never jumps from one page to the next. */
function ParleyMarkBar({ mark = <ParleyMark className="text-[16px] md:text-[17px]" />, className, children }: { /** The logo, such as in a link. */ mark?: React.ReactNode; className?: string; /** On the right. */ children?: React.ReactNode }) {
  return (
    <header className={cn("h-14 px-4.5 md:h-auto md:px-[30px] md:pt-[34px] flex shrink-0 items-center justify-between gap-x-3", className)}>
      <span className="flex">{mark}</span>
      {children}
    </header>
  )
}

export { ParleyMark, ParleyMarkBar }
