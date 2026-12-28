"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { FieldError } from "@/components/ui/field"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

/** The code from an email. Pasting fills it, and `onComplete` runs when the last number is in. */
function ParleyCodeInput({
  label,
  error,
  length = 6,
  className,
  ...props
}: Omit<React.ComponentProps<typeof InputOTP>, "maxLength" | "render" | "children" | "containerClassName"> & {
  label: string
  error?: React.ReactNode
  length?: number
}) {
  const id = React.useId()
  return (
    <div className={cn("grid gap-2", className)}>
      <InputOTP
        maxLength={length}
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label={label}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? id : undefined}
        {...props}
      >
        <InputOTPGroup className="w-full gap-2">
          {Array.from({ length }, (_, n) => (
            <InputOTPSlot key={n} index={n} className="h-13 w-auto max-w-14 min-w-0 flex-1 [font-family:inherit] rounded-[10px] text-[20px] font-medium" />
          ))}
        </InputOTPGroup>
      </InputOTP>
      <FieldError id={id}>{error}</FieldError>
    </div>
  )
}

export { ParleyCodeInput }
