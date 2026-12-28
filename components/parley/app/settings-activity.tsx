"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { useAnswer } from "@/lib/block-hooks"
import { doingsFile, type FormDoingFilter } from "@/lib/form-team"
import { saveFile } from "@/lib/product-tools"
import type { ParleyDoingsPage } from "@/components/parley/app/api"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyActivity } from "@/components/parley/blocks/activity"
import { toast } from "@/components/ui/toast"

const STEP = 30

export default function Activity() {
  const { data, store } = useParley()
  const router = useRouter()
  const [filter, setFilter] = React.useState<FormDoingFilter>({})
  const [most, setMost] = React.useState(STEP)
  const list = useAnswer<ParleyDoingsPage>(JSON.stringify([filter, most]), () => store.api.loadActivity(filter, most), "The activity did not load.")
  if (!data) return null
  /* The older ones come under what is there. With another filter the old list is not true any more. */
  const shown = list.data ?? (most > STEP ? list.last : undefined)
  return (
    <ParleyActivity
      doings={list.error ? "failed" : shown?.doings}
      more={shown?.more}
      loadingMore={list.loading && !!shown}
      people={data.members.filter((one) => !one.invited).map(({ id, name, email }) => ({ id, name: name || email }))}
      filter={filter}
      onFilter={(next) => {
        setFilter(next)
        setMost(STEP)
      }}
      onMore={() => setMost((now) => now + STEP)}
      onRetry={list.retry}
      onDownload={async () => {
        const all = await store.api.loadActivity(filter, 10_000).catch(() => null)
        if (all) saveFile("activity.csv", doingsFile(all.doings), "text/csv")
        else toast.error("The file was not made. Try again.")
      }}
      hrefOf={({ formId }) => (formId && data.forms.some((form) => form.id === formId) ? paths.form(formId) : undefined)}
      onNavigate={(href) => router.push(href)}
    />
  )
}
