"use client"

import * as React from "react"

import { Late } from "@/lib/late"
import { cn } from "@/lib/utils"
import { parleyLook } from "@/components/parley/look"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

const kinds = {
  solid: "bg-ink text-page hover:bg-[color-mix(in_srgb,var(--ink),var(--page)_18%)]",
  tint: "bg-(--tint) text-(--tint-ink) hover:bg-[color-mix(in_srgb,var(--tint),var(--brand)_12%)]",
  outline: "border-line-strong bg-surface text-ink shadow-none hover:bg-hover aria-expanded:bg-hover",
  quiet: "bg-transparent text-ink-2 hover:bg-hover hover:text-ink aria-expanded:bg-hover aria-expanded:text-ink",
  danger: "bg-danger-fill text-white hover:bg-[color-mix(in_srgb,var(--danger-fill),black_12%)]",
}
const sizes = { sm: "h-8 rounded-[9px] px-3 text-[13px]", md: "h-(--control) rounded-[11px] px-4 text-[14px]", lg: "h-11 rounded-[12px] px-5 text-[15px]" }

type ParleyButtonProps = Omit<React.ComponentProps<typeof Button>, "variant" | "size" | "ripple"> & {
  kind?: keyof typeof kinds
  size?: keyof typeof sizes
  /** It is on its way: presses do nothing, and a spinner shows when it takes a moment. The button keeps the focus. */
  pending?: boolean
}

/** The button of Parley. "solid" is the one thing a page is for, so a page has one. */
function ParleyButton({ kind = "solid", size = "md", pending = false, className, children, onClick, asChild, ...props }: ParleyButtonProps) {
  return (
    <Button
      type={asChild ? undefined : "button"}
      data-kind={kind}
      asChild={asChild}
      aria-disabled={pending || undefined}
      className={cn("font-medium aria-disabled:opacity-70", kinds[kind], sizes[size], className)}
      onClick={(event) => {
        if (pending) return event.preventDefault()
        onClick?.(event)
      }}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {pending && <Late><Spinner className="size-4" /></Late>}
          {children}
        </>
      )}
    </Button>
  )
}

const squares = { sm: "size-8", md: "size-(--control)", lg: "size-11" }

/** A button that is only an icon. Its `label` is read out, and shows when it is pointed at. */
function ParleyIconButton({ label, shortcut, side, kind = "quiet", size = "md", className, ...props }: Omit<ParleyButtonProps, "aria-label" | "pending"> & { label: string; /** Keys shown after the label. */ shortcut?: string; side?: "top" | "right" | "bottom" | "left" }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" aria-label={label} className={cn("rounded-[10px] p-0 has-[>svg:first-child]:ps-0", kinds[kind], squares[size], className)} {...props} />
      </TooltipTrigger>
      <TooltipContent side={side} shortcut={shortcut} className={cn(parleyLook, "text-page")}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

export { ParleyButton, ParleyIconButton, type ParleyButtonProps }
