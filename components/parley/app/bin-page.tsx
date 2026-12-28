"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { problemIn, useAnswer } from "@/lib/block-hooks"
import { daysLeft } from "@/lib/form-home"
import { nameIn } from "@/lib/form-model"
import type { ParleyBinnedForm } from "@/components/parley/app/api"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { when } from "@/components/parley/app/when"
import { ParleyBinScreen } from "@/components/parley/screens/bin-screen"
import { ParleyThemeCard } from "@/components/parley/ui/theme"
import { toast } from "@/components/ui/toast"

function BinPage() {
  const { store } = useParley()
  const router = useRouter()
  const bin = useAnswer<ParleyBinnedForm[]>("bin", () => store.api.loadBin(), "The bin did not load.")
  const [gone, setGone] = React.useState<string[]>([])
  /* A new list knows what is there. This page keeps its state while you look at another one. */
  const [seen, setSeen] = React.useState(bin.data)
  if (bin.data !== seen) {
    setSeen(bin.data)
    setGone([])
  }
  const left = bin.data?.filter(({ form }) => !gone.includes(form.id))
  const take = (ids: string[]) => setGone((now) => [...now, ...ids])
  return (
    <ParleyBinScreen
      items={bin.error ? "failed" : left?.map(({ form, deletedAt }) => ({ id: form.id, name: form.name, answers: form.answers, deleted: when(deletedAt), left: daysLeft(deletedAt), cover: <ParleyThemeCard theme={form.draft.theme} title={nameIn(form.draft.welcome?.title || form.draft.questions[0]?.title || "", form.draft) || undefined} /> }))}
      backHref={paths.home}
      onRetry={bin.retry}
      onRestore={async (ids) => {
        const answer = await store.restoreForms(ids)
        if (problemIn(answer)) return answer
        take(ids)
        toast.success(ids.length === 1 ? "The form is back, with its answers" : `${ids.length} forms are back, with their answers`)
      }}
      onDelete={async (ids) => {
        const answer = await store.emptyBin(ids)
        if (problemIn(answer)) return answer
        take(ids)
      }}
      onNavigate={(href) => router.push(href)}
    />
  )
}

export { BinPage }
