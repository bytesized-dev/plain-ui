"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"

import { problemIn, useAnswer } from "@/lib/block-hooks"
import { ParleyWaiting } from "@/components/parley/app/gate"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import type { ParleyInvite } from "@/components/parley/blocks/join"
import { ParleyJoinScreen } from "@/components/parley/screens/join-screen"

/** Works with and without an account, so it stands outside the gate. */
function JoinPage() {
  const code = String(useParams().code)
  const { ready, data, store } = useParley()
  const router = useRouter()
  const invite = useAnswer<ParleyInvite | null>(code, () => store.api.openInvite(code), "The invite did not load.")
  const [declined, setDeclined] = React.useState("")
  if (!ready) return <ParleyWaiting />
  return (
    <ParleyJoinScreen
      key={code}
      state={declined === code ? "declined" : invite.error ? "failed" : invite.data ? "open" : invite.data === null ? "gone" : "loading"}
      invite={invite.data ?? undefined}
      you={data?.account.email}
      homeHref={paths.home}
      onRetry={invite.retry}
      onNavigate={(href) => router.push(href)}
      onJoin={async (who) => {
        const answer = await store.join(code, who)
        if (problemIn(answer)) return answer
        router.replace(paths.home)
      }}
      onDecline={async () => {
        const answer = await store.api.declineInvite(code)
        if (problemIn(answer)) return answer
        setDeclined(code)
      }}
      onSignOut={() => store.signOut()}
    />
  )
}

export { JoinPage }
