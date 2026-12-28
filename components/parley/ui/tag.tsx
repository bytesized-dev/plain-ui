import * as React from "react"

import { cn } from "@/lib/utils"

const tones = {
  neutral: "bg-fill text-ink-2",
  brand: "bg-(--tint) text-(--tint-ink)",
  ok: "bg-ok/12 text-ok-ink",
  warn: "bg-warn/14 text-warn-ink",
  danger: "bg-danger/12 text-danger-ink",
}

/** One or two words about the thing beside it. */
function ParleyTag({ tone = "neutral", className, ...props }: React.ComponentProps<"span"> & { tone?: keyof typeof tones }) {
  return <span className={cn("inline-flex h-[22px] shrink-0 items-center gap-1 rounded-[7px] px-2 text-[12px] font-medium whitespace-nowrap", tones[tone], className)} {...props} />
}

export { ParleyTag }
