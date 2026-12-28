"use client"

import * as React from "react"

import { followLink } from "@/lib/block-utils"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { ParleyLandingIdeas } from "@/components/parley/blocks/landing-ideas"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"

/** A new page: which form it is for, and which ready-made page it starts from. */
function ParleyLandingStartScreen({ backHref, formHref, onNavigate, ...ideas }: React.ComponentProps<typeof ParleyLandingIdeas> & { backHref: string; /** Where someone without a form makes one. */ formHref: string; onNavigate?: (href: string) => void }) {
  const go = (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => followLink(event, href, onNavigate)
  return (
    <ParleyPage wide title="New page" description="Every word and picture can change later." action={<ParleyButton kind="quiet" asChild><a href={backHref} onClick={go(backHref)}><ArrowLeftIcon />All pages</a></ParleyButton>}>
      {ideas.forms.length ? (
        <ParleyLandingIdeas {...ideas} />
      ) : (
        <ParleyEmpty title="A page needs a form" action={<ParleyButton asChild><a href={formHref} onClick={go(formHref)}>Make a form</a></ParleyButton>}>Make the form first. Then come back and put a page around it.</ParleyEmpty>
      )}
    </ParleyPage>
  )
}

export { ParleyLandingStartScreen }
