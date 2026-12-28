"use client"

import * as React from "react"

import type { FormLogo } from "@/lib/form-model"
import { cn } from "@/lib/utils"

/** A logo in the size a form has room for. When its picture can't be found, its words are there instead. */
function ParleyLogo({ logo, className }: { logo: FormLogo; className?: string }) {
  const [missing, setMissing] = React.useState<string>()
  if (missing === logo.src) return logo.alt ? <span className={cn("text-[15px] font-semibold wrap-anywhere", className)}>{logo.alt}</span> : null
  /* eslint-disable-next-line @next/next/no-img-element */
  return <img src={logo.src} alt={logo.alt} onError={() => setMissing(logo.src)} className={cn("block h-9 w-auto max-w-44 object-contain", className)} />
}

export { ParleyLogo }
