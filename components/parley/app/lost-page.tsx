"use client"

import { usePathname, useRouter } from "next/navigation"

import { mayOf } from "@/lib/form-team"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyLostScreen } from "@/components/parley/screens/lost-screen"

/** An address that leads nowhere, or to something that this person can't open. */
function LostPage({ kind = "missing" }: { kind?: "missing" | "closed" }) {
  const { data, store } = useParley()
  const router = useRouter()
  const pathname = usePathname()
  const manages = data && mayOf(data.members, data.account.id).manages
  return <ParleyLostScreen kind={kind} homeHref={paths.home} helpHref={paths.help()} onAsk={kind === "closed" && !manages ? () => store.api.askAccess(pathname) : undefined} onNavigate={(href) => router.push(href)} />
}

export { LostPage }
