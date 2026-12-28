"use client"

import * as React from "react"

import type { FormLandingContent } from "@/lib/form-landing"
import type { FormTheme } from "@/lib/form-model"
import { ParleyLandingView } from "@/components/parley/blocks/landing-view"

/** The public page: your words, and the form in a frame of its own, so the two never get in each other's way. */
function ParleyOpenLandingScreen({ content, theme, form, badge }: { content: FormLandingContent; theme: FormTheme; /** The link of the form and its name. */ form: { href: string; name: string }; /** Who made it, on the free plan. */ badge?: React.ReactNode }) {
  return (
    <main style={{ background: theme.page }} className="min-h-dvh">
      <ParleyLandingView content={content} theme={theme} foot={badge} form={<iframe src={form.href} title={form.name} allow="camera; microphone" className="block h-[min(680px,88dvh)] w-full" />} />
    </main>
  )
}

export { ParleyOpenLandingScreen }
