"use client"

import { useRouter, useSearchParams } from "next/navigation"

import { LANDING_IDEAS } from "@/components/parley/app/landing-ideas"
import { formsToEdit } from "@/components/parley/app/landings"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyLandingStartScreen } from "@/components/parley/screens/landing-start-screen"

function LandingStartPage() {
  const { data, store } = useParley()
  const router = useRouter()
  const form = useSearchParams().get("form") ?? undefined
  if (!data) return null
  return (
    <ParleyLandingStartScreen
      key={form}
      ideas={LANDING_IDEAS}
      forms={formsToEdit(data).map((one) => ({ id: one.id, name: one.name, theme: (one.live ?? one.draft).theme }))}
      form={form}
      backHref={paths.landings}
      formHref={paths.start}
      onNavigate={(href) => router.push(href)}
      onMake={async (idea, formId) => {
        const form = data.forms.find((one) => one.id === formId)
        if (!form) return { error: "Pick a form first." }
        const made = await store.addLanding({ name: `${form.name.slice(0, 74)} page`, formId, draft: LANDING_IDEAS.find((one) => one.id === idea)!.content })
        if ("error" in made) return made
        router.push(paths.landing(made.id))
      }}
    />
  )
}

export { LandingStartPage }
