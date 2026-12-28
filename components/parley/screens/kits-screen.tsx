"use client"

import * as React from "react"

import { followLink } from "@/lib/block-utils"
import { PlusIcon } from "@/components/icons/plus"
import { ParleyKits } from "@/components/parley/blocks/kit-list"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"

/** Your brand kits: a logo, colours and a font once, for every form. */
function ParleyKitsScreen({ newHref, ...list }: React.ComponentProps<typeof ParleyKits> & { newHref: string }) {
  const start = (
    <ParleyButton asChild>
      <a href={newHref} onClick={(event) => followLink(event, newHref, list.onNavigate)}>
        <PlusIcon />
        New brand kit
      </a>
    </ParleyButton>
  )
  return (
    <ParleyPage wide title="Brand kits" description="Your logo, colours and font in one place, for every form." action={list.kits.length > 0 && start}>
      {list.kits.length ? <ParleyKits {...list} /> : <ParleyEmpty title="Make your forms look like yours" art={<ParleyArt src="art:tiles" />} action={start}>Give us your website, your logo or one colour. You get a look that is easy to read.</ParleyEmpty>}
    </ParleyPage>
  )
}

export { ParleyKitsScreen }
