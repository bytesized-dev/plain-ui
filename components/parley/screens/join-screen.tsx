"use client"

import * as React from "react"

import { followLink } from "@/lib/block-utils"
import { ParleyJoin } from "@/components/parley/blocks/join"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleyMarkBar } from "@/components/parley/ui/mark"
import { Spinner } from "@/components/ui/spinner"

/** The page behind the link of an invite. */
function ParleyJoinScreen({ state, homeHref, onRetry, onNavigate, ...join }: { state: "loading" | "failed" | "gone" | "declined" | "open"; homeHref: string; onRetry: () => void; onNavigate?: (href: string) => void } & Omit<React.ComponentProps<typeof ParleyJoin>, "invite"> & { invite?: React.ComponentProps<typeof ParleyJoin>["invite"] }) {
  const home = (
    <ParleyButton asChild kind="outline">
      <a href={homeHref} onClick={(event) => followLink(event, homeHref, onNavigate)}>Go to your forms</a>
    </ParleyButton>
  )
  return (
    <main className="flex min-h-dvh flex-col bg-page pb-6">
      <ParleyMarkBar />
      <div className="grid flex-1 place-items-center px-4 py-10">
        {state === "loading" ? (
          <Spinner className="size-5" label="Loading the invite" />
        ) : state === "open" && join.invite ? (
          <ParleyJoin {...join} invite={join.invite} />
        ) : (
          <div>
            <h1 className="sr-only">Invite</h1>
            {state === "failed" ? (
              <ParleyEmpty title="The invite did not load" action={<ParleyButton kind="outline" onClick={onRetry}>Try again</ParleyButton>}>Check your connection.</ParleyEmpty>
            ) : state === "declined" ? (
              <ParleyEmpty title="You said no" art={<ParleyArt src="art:waves" />} action={home}>Nothing was made for you. You can close this page.</ParleyEmpty>
            ) : (
              <ParleyEmpty title="This invite does not work any more" art={<ParleyArt src="art:tiles" />} action={home}>It was used, or taken back. Ask for a new one.</ParleyEmpty>
            )}
          </div>
        )}
      </div>
    </main>
  )
}

export { ParleyJoinScreen }
