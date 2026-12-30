"use client"

import { VerifyCode } from "@/components/ui/verify-code"

export function FourDigits() {
  return (
    <VerifyCode digits={4} onVerify={() => {}} />
  )
}

export function CodeExpired() {
  return (
    <VerifyCode onVerify={async () => ({ error: "This code is too old. Send a new one." })} onResend={() => {}} />
  )
}
