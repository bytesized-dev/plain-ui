"use client"

import * as React from "react"

import { followLink } from "@/lib/block-utils"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { ParleyKitStart } from "@/components/parley/blocks/kit-start"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyIconButton } from "@/components/parley/ui/button"

/** The page where a brand kit starts. */
function ParleyKitStartScreen({ backHref, onNavigate, ...start }: React.ComponentProps<typeof ParleyKitStart> & { backHref: string; onNavigate?: (href: string) => void }) {
  return (
    <ParleyPage
      title="New brand kit"
      description="Where can we find your colours?"
      action={
        <ParleyIconButton label="All brand kits" asChild>
          <a href={backHref} onClick={(event) => followLink(event, backHref, onNavigate)}><ArrowLeftIcon /></a>
        </ParleyIconButton>
      }
    >
      <ParleyKitStart {...start} />
    </ParleyPage>
  )
}

export { ParleyKitStartScreen }
