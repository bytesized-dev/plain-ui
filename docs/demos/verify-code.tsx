"use client"

import { VerifyCode } from "@/components/ui/verify-code"

export default function VerifyCodeDemo() {
  return (
    <VerifyCode
      onVerify={async (code) => {
        await new Promise((done) => setTimeout(done, 1100))
        if (code !== "123456") return { error: "That code is not right. Try 123456." }
      }}
      onResend={() => new Promise<void>((done) => setTimeout(done, 400))}
    />
  )
}
