"use client"

import * as React from "react"

import { ParleyNews } from "@/components/parley/blocks/news"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyEmpty } from "@/components/parley/ui/empty"

/** What is new in the app. */
function ParleyNewsScreen(props: React.ComponentProps<typeof ParleyNews>) {
  return (
    <ParleyPage title="What is new" description="New things, and old ones that got better.">
      {props.news.length ? <ParleyNews {...props} /> : <ParleyEmpty title="Nothing new yet">Come back in a while.</ParleyEmpty>}
    </ParleyPage>
  )
}

export { ParleyNewsScreen }
