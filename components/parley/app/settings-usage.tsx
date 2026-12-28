"use client"

import { useRouter } from "next/navigation"

import { useAnswer } from "@/lib/block-hooks"
import type { FormUsage } from "@/lib/form-team"
import { PLANS } from "@/components/parley/app/options"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyUsageReport } from "@/components/parley/blocks/usage"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"

export default function Usage() {
  const { data, store } = useParley()
  const router = useRouter()
  const usage = useAnswer<FormUsage>("usage", () => store.api.loadUsage(), "The numbers did not load.")
  if (!data) return null
  if (usage.error) return <ParleyEmpty title="The numbers did not load" action={<ParleyButton kind="outline" onClick={usage.retry}>Try again</ParleyButton>}>Check your connection.</ParleyEmpty>
  if (!usage.data) return <Skeleton className="h-80 rounded-(--card-radius)" />
  return (
    <ParleyUsageReport
      usage={usage.data}
      {...data.usage.answers}
      planName={PLANS.find((one) => one.id === data.billing.plan)?.name ?? "Free"}
      forms={data.forms.map(({ id, name }) => ({ id, name, href: paths.form(id, "answers") }))}
      plansHref={paths.plans}
      onNavigate={(href) => router.push(href)}
    />
  )
}
