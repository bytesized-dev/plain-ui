"use client"

import { useParams, useRouter, useSearchParams } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { localDay } from "@/lib/block-utils"
import { landingState } from "@/lib/form-landing"
import { START_THEME } from "@/lib/form-model"
import { formsToEdit, mayEditLanding, useLandingActions } from "@/components/parley/app/landings"
import { LostPage } from "@/components/parley/app/lost-page"
import { paths, siteOf } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyLandingScreen, type ParleyLandingScreenView } from "@/components/parley/screens/landing-screen"
import { toast } from "@/components/ui/toast"

function LandingPage() {
  const id = decodeURIComponent(String(useParams().id))
  const asked = useSearchParams().get("view")
  const view: ParleyLandingScreenView = asked === "link" || asked === "numbers" ? asked : "page"
  const { data, saving, store } = useParley()
  const router = useRouter()
  const actions = useLandingActions()
  if (!data) return null
  const page = data.landings?.find((one) => one.id === id)
  if (!page) return <LostPage kind="closed" />
  const edits = mayEditLanding(data, page)
  const own = data.forms.find((one) => one.id === page.formId)
  const forms = edits ? formsToEdit(data) : own ? [own] : []
  return (
    <ParleyLandingScreen
      key={id}
      page={page}
      state={landingState(page, data.forms.find((one) => one.id === (page.live ?? page).formId), localDay())}
      view={view}
      onView={(next) => router.replace(paths.landing(id, next), { scroll: false })}
      saving={saving[id]}
      forms={forms.map((one) => ({ id: one.id, name: one.name, content: one.draft, live: one.live, views: one.views, answers: one.answers }))}
      look={START_THEME}
      today={localDay()}
      link={siteOf(window.location) + paths.openLanding(page.slug)}
      openHref={paths.openLanding(page.slug)}
      backHref={paths.landings}
      onNavigate={(href) => router.push(href)}
      {...(edits && {
        ...actions,
        onUpload: store.api.sendPicture,
        onChange: (change: Parameters<typeof store.changeLanding>[1]) => store.changeLanding(id, change),
        onPublish: () => store.publishLanding(id, true),
        onSlug: (slug: string) => store.setLandingSlug(id, slug),
        onDelete: async () => {
          const answer = await actions.onDelete(id)
          if (problemIn(answer)) return answer
          toast.success(`${page.name} is gone`)
          router.replace(paths.landings)
        },
      })}
    />
  )
}

export { LandingPage }
