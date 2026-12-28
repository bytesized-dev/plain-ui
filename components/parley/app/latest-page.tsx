"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { problemIn, useAnswer } from "@/lib/block-hooks"
import { glimpseOf, type FormLatestFilter } from "@/lib/form-home"
import type { FormAnswer, FormRecord } from "@/lib/form-model"
import type { ParleyLatestPage } from "@/components/parley/app/api"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { when } from "@/components/parley/app/when"
import type { ParleyLatestAnswer } from "@/components/parley/blocks/latest"
import { ParleyLatestScreen } from "@/components/parley/screens/latest-screen"

const PART = 20

/** An answer as the lists over all forms show it. Nothing when its form is gone. */
export function latestItem(answer: FormAnswer, forms: FormRecord[]): ParleyLatestAnswer | undefined {
  const form = forms.find((one) => one.id === answer.formId)
  if (!form) return
  return { id: answer.id, href: paths.answer(form.id, answer.id), ...glimpseOf(form.live ?? form.draft, answer), form: form.name, at: when(answer.finishedAt ?? answer.startedAt), stopped: !answer.finishedAt, starred: answer.starred, tags: answer.tags }
}

function LatestPage() {
  const { data, store } = useParley()
  const router = useRouter()
  const [filter, setFilter] = React.useState<FormLatestFilter>({})
  const [most, setMost] = React.useState(PART)
  /* The stars that were pressed here, until the list is asked for again. */
  const [stars, setStars] = React.useState<Record<string, boolean>>({})
  const beat = data?.forms.reduce((sum, form) => sum + form.answers, 0) ?? 0
  const found = useAnswer<ParleyLatestPage>(data ? JSON.stringify([filter, most, beat]) : "", () => store.api.loadLatest(filter, most), "The answers did not load.", filter.text ? 250 : 0)
  /* A new list knows them, also when a star was changed on another page. */
  const [seen, setSeen] = React.useState(found.data)
  if (found.data !== seen) {
    setSeen(found.data)
    if (found.data) setStars({})
  }
  if (!data) return null
  const page = found.data ?? found.last
  return (
    <ParleyLatestScreen
      answers={found.error ? "failed" : page?.answers.flatMap((one) => latestItem({ ...one, starred: stars[one.id] ?? one.starred }, data.forms) ?? [])}
      more={page?.more}
      loadingMore={found.loading}
      forms={data.forms.filter((one) => one.live)}
      filter={filter}
      onFilter={(next) => (setFilter(next), setMost(PART))}
      onMore={() => setMost(most + PART)}
      onRetry={found.retry}
      onStar={async (id, on) => {
        const answer = page?.answers.find((one) => one.id === id)
        if (!answer) return
        setStars((now) => ({ ...now, [id]: on }))
        const saved = await store.changeAnswers(answer.formId, [id], { starred: on })
        if (problemIn(saved)) setStars((now) => ({ ...now, [id]: !on }))
        return saved
      }}
      onNavigate={(href) => router.push(href)}
    />
  )
}

export { LatestPage }
