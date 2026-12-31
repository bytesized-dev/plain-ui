"use client"

import * as React from "react"

import { followLink } from "@/lib/block-utils"
import { PlusIcon } from "@/components/icons/plus"
import { ParleyLandings } from "@/components/parley/blocks/landing-list"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"

/** Your pages: each one says what a form is about, and has the form on it. */
function ParleyLandingsScreen({ newHref, ...list }: React.ComponentProps<typeof ParleyLandings> & { /** Leave it out for someone who may only look. */ newHref?: string }) {
  const start = newHref && (
    <ParleyButton asChild>
      <a href={newHref} onClick={(event) => followLink(event, newHref, list.onNavigate)}><PlusIcon />New page</a>
    </ParleyButton>
  )
  return (
    <ParleyPage wide title="Pages" description="A page around a form: what it is about first, then the form." action={list.pages.length > 0 && start}>
      {list.pages.length ? <ParleyLandings {...list} /> : <ParleyEmpty title="No pages yet" art={<ParleyArt src="art:tiles" />} action={start}>Tell people what they sign up for, and they answer more often. Start from a ready-made page.</ParleyEmpty>}
    </ParleyPage>
  )
}

export { ParleyLandingsScreen }
