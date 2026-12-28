"use client"

import { localDay } from "@/lib/block-utils"
import { landingChanged, landingState, type FormLanding } from "@/lib/form-landing"
import { START_THEME } from "@/lib/form-model"
import { mayOf } from "@/lib/form-team"
import type { ParleyData } from "@/components/parley/app/api"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import type { ParleyLandingActions, ParleyLandingItem } from "@/components/parley/blocks/landing-list"
import { toast } from "@/components/ui/toast"

/** The forms of the spaces that this person may change. A page belongs to the space of its form. */
export function formsToEdit(data: ParleyData) {
  const may = mayOf(data.members, data.account.id)
  return data.forms.filter((form) => may.in(data.spaces.find((one) => one.id === form.spaceId)) === "edit")
}
/** A page whose form is gone gets another one from who manages. */
export const mayEditLanding = (data: ParleyData, page: FormLanding) =>
  data.forms.some((form) => form.id === page.formId) ? formsToEdit(data).some((form) => form.id === page.formId) : mayOf(data.members, data.account.id).manages

export function landingItem(data: ParleyData, page: FormLanding): ParleyLandingItem {
  const form = data.forms.find((one) => one.id === (page.live ?? page).formId)
  const sum = (what: "views" | "answers") => page.days.reduce((all, one) => all + one[what], 0)
  return {
    id: page.id, name: page.name, href: paths.landing(page.id), openHref: page.live && paths.openLanding(page.slug), state: landingState(page, form, localDay()), changed: landingChanged(page), form: form?.name,
    theme: (form?.live ?? form?.draft)?.theme ?? START_THEME, content: page.draft, views: sum("views"), answers: sum("answers"), locked: !mayEditLanding(data, page),
  }
}

/** What the menu of a page does, on its card and on its page. */
export function useLandingActions(): Required<ParleyLandingActions> {
  const { store } = useParley()
  return {
    onRename: (id, name) => store.renameLanding(id, name),
    async onCopy(id) {
      const made = await store.copyLanding(id)
      if ("error" in made) return made
      toast.success(`${made.name} is with your pages`)
    },
    async onHide(id) {
      const answer = await store.publishLanding(id, false)
      if (answer) return answer
      toast.success("Nobody can open it any more")
    },
    onDelete: (id) => store.deleteLanding(id),
  }
}
