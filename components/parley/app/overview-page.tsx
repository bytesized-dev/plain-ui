"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { useAnswer } from "@/lib/block-hooks"
import { localDay } from "@/lib/block-utils"
import { noticesIn, type FormNotice, type FormPulse } from "@/lib/form-home"
import type { ParleyLatestPage } from "@/components/parley/app/api"
import { latestItem } from "@/components/parley/app/latest-page"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyOverviewScreen } from "@/components/parley/screens/overview-screen"

const HREFS: Record<FormNotice["kind"], (id: string) => string> = { failed: (id) => paths.form(id, "connect"), ending: (id) => paths.share(id, "who"), full: (id) => paths.share(id, "who"), changed: (id) => paths.form(id) }
const greet = (hour: number) => (hour < 5 ? "Good evening" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening")

function OverviewPage() {
  const { data, store } = useParley()
  const router = useRouter()
  const [days, setDays] = React.useState<7 | 30>(30)
  /* A new answer asks for the numbers again. */
  const beat = data?.forms.reduce((sum, form) => sum + form.answers, 0) ?? 0
  const pulse = useAnswer<FormPulse>(data?.forms.length ? `${days} ${beat}` : "", () => store.api.loadPulse(days), "The numbers did not load.")
  const latest = useAnswer<ParleyLatestPage>(data?.forms.length ? `${beat}` : "", () => store.api.loadLatest({}, 5), "The answers did not load.")
  if (!data) return null
  /* The numbers of the other time would be wrong under this title. */
  const numbers = pulse.data ?? (pulse.last?.days.length === days ? pulse.last : undefined)
  const answers = latest.data ?? latest.last
  return (
    <ParleyOverviewScreen
      greeting={`${greet(new Date().getHours())}, ${data.account.name.split(" ")[0]}`}
      days={days}
      onDays={setDays}
      hasForms={data.forms.length > 0}
      pulse={numbers ?? (pulse.error ? "failed" : undefined)}
      busy={(numbers?.forms ?? []).flatMap(({ id, now, before }) => {
        const form = data.forms.find((one) => one.id === id)
        return form && now ? [{ id, name: form.name, href: paths.form(id, "answers"), now, before }] : []
      }).slice(0, 5)}
      notices={noticesIn(data.forms, localDay()).slice(0, 5)}
      noticeHref={(one) => HREFS[one.kind](one.formId)}
      latest={answers ? answers.answers.flatMap((one) => latestItem(one, data.forms) ?? []) : latest.error ? "failed" : undefined}
      latestHref={paths.latest}
      newHref={paths.start}
      onRetry={() => {
        if (pulse.error) pulse.retry()
        if (latest.error) latest.retry()
      }}
      onNavigate={(href) => router.push(href)}
    />
  )
}

export { OverviewPage }
