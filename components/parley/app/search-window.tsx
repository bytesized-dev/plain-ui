"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { askServer, FOUND_ICONS, itemsOf, lastForms } from "@/components/parley/app/found"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleySearchDialog } from "@/components/parley/blocks/search-dialog"

/** The search over every page. It loads when someone opens it. */
export default function SearchWindow({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { data, store } = useParley()
  const router = useRouter()
  const items = React.useMemo(() => (data ? itemsOf(data) : []), [data])
  if (!data) return null
  return <ParleySearchDialog open={open} onOpenChange={onOpenChange} items={items} start={lastForms(data)} icons={{ ...FOUND_ICONS, "Your last forms": FOUND_ICONS.Forms }} onFind={(text) => askServer(store.api, data, text)} allHref={paths.search} onNavigate={(href) => router.push(href)} />
}
