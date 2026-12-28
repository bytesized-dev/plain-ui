"use client"

import type * as React from "react"
import { useRouter } from "next/navigation"

import { mayOf } from "@/lib/form-team"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyAlonePage } from "@/components/parley/blocks/page"
import { ParleyEmpty } from "@/components/parley/ui/empty"

/** Around the pages where money moves. */
function AdminsOnly({ children }: { children: React.ReactNode }) {
  const { data } = useParley()
  const router = useRouter()
  if (!data || mayOf(data.members, data.account.id).manages) return children
  return (
    <ParleyAlonePage narrow title="Plan and billing" back="Your forms" backHref={paths.home} onNavigate={(href) => router.push(href)}>
      <ParleyEmpty title="An admin takes care of the plan">Ask {data.members.find((one) => one.role === "owner")?.name || "the owner"} if you need more room.</ParleyEmpty>
    </ParleyAlonePage>
  )
}

export { AdminsOnly }
