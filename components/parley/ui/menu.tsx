"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { parleyLook } from "@/components/parley/look"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

function ParleyMenuContent({ className, ...props }: React.ComponentProps<typeof DropdownMenuContent>) {
  return <DropdownMenuContent className={cn(parleyLook, "rounded-[14px] p-1.5", className)} {...props} />
}

function ParleyMenuItem({ className, ...props }: React.ComponentProps<typeof DropdownMenuItem>) {
  return <DropdownMenuItem className={cn("min-h-9 gap-2.5 px-2.5", className)} {...props} />
}

/** A row that opens a second menu beside the first. */
function ParleyMenuSub({ label, icon, children }: { label: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="min-h-9 gap-2.5 px-2.5">
        {icon}
        {label}
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className={cn(parleyLook, "max-h-72 max-w-60 overflow-y-auto rounded-[14px] p-1.5")}>{children}</DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}

/** A row that is one of a set, with a line under its name. */
function ParleyMenuChoice({ title, hint, className, ...props }: Omit<React.ComponentProps<typeof DropdownMenuRadioItem>, "children" | "title"> & { title: string; hint?: string }) {
  return (
    <DropdownMenuRadioItem className={cn("min-h-9 px-2.5 py-2", className)} {...props}>
      <span className="min-w-0 leading-snug">
        <span className="block font-medium">{title}</span>
        {hint && <span className="block text-[13px] text-ink-2">{hint}</span>}
      </span>
    </DropdownMenuRadioItem>
  )
}

export {
  DropdownMenu as ParleyMenu,
  DropdownMenuLabel as ParleyMenuLabel,
  DropdownMenuRadioGroup as ParleyMenuChoices,
  DropdownMenuSeparator as ParleyMenuSeparator,
  DropdownMenuTrigger as ParleyMenuTrigger,
  ParleyMenuChoice,
  ParleyMenuContent,
  ParleyMenuItem,
  ParleyMenuSub,
}
