"use client"

import { useParams, useRouter, useSearchParams } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { kitState } from "@/lib/form-kit"
import { mailOf } from "@/lib/form-mail"
import { emptyContent, isChanged, type FormContent } from "@/lib/form-model"
import { useKitActions } from "@/components/parley/app/kits"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyKitScreen } from "@/components/parley/screens/kit-screen"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { toast } from "@/components/ui/toast"

/* To look at a kit on, while there is no form. */
const EXAMPLE: FormContent = {
  ...emptyContent(),
  welcome: { title: "Tell us how it went", text: "Three questions. It takes a minute.", button: "Start" },
  questions: [
    { id: "how", kind: "rating", title: "How was it?", required: true, max: 5 },
    { id: "why", kind: "choice", title: "What did you like most?", options: [{ id: "a", label: "The people" }, { id: "b", label: "The place" }, { id: "c", label: "What I made" }] },
    { id: "mail", kind: "email", title: "Where can we write to you?" },
  ],
}

function KitPage() {
  const id = decodeURIComponent(String(useParams().id))
  const view = useSearchParams().get("view") === "forms" ? "forms" : "look"
  const { data, saving, store } = useParley()
  const router = useRouter()
  const { onDelete, ...actions } = useKitActions()
  if (!data) return null
  const { forms, preferences, account } = data
  const kit = data.kits?.find((one) => one.id === id)
  if (!kit)
    return (
      <ParleyPage title="Nothing is here">
        <ParleyEmpty title="This brand kit is gone" action={<ParleyButton kind="outline" onClick={() => router.push(paths.kits)}>See all brand kits</ParleyButton>}>
          Someone deleted it, or the link is not complete.
        </ParleyEmpty>
      </ParleyPage>
    )
  /* The forms that use it come first. */
  const examples = [
    ...forms.filter((one) => one.draft.questions.length).toSorted((a, b) => Number(b.draft.theme.id === id) - Number(a.draft.theme.id === id)).map((one) => ({ id: one.id, name: one.name, content: one.draft })),
    { id: "example", name: "An example", content: EXAMPLE },
  ]
  return (
    <ParleyKitScreen
      key={id}
      kit={kit}
      first={preferences.theme === id}
      view={view}
      onView={(next) => router.replace(paths.kit(id, next), { scroll: false })}
      saving={saving[id]}
      examples={examples}
      mailFor={(form, theme) => {
        const { name, content } = examples.find((one) => one.id === form)!
        return mailOf({ kind: "thanks", mail: forms.find((one) => one.id === form)?.settings.mails?.thanks, content: { ...content, theme }, name, by: preferences.organization, owner: preferences.replyTo || account.email })
      }}
      forms={forms.map((form) => ({ id: form.id, name: form.name, href: paths.form(form.id, "look"), state: kitState(form.draft, kit), look: form.draft.theme.name, waiting: isChanged(form), unsaved: saving[form.id] === "failed" }))}
      onChange={(change) => store.changeKit(id, change)}
      onUse={(ids) => store.useKit(id, ids)}
      onUpload={store.api.sendPicture}
      backHref={paths.kits}
      onNavigate={(href) => router.push(href)}
      {...actions}
      onDelete={async () => {
        const answer = await onDelete(id)
        if (problemIn(answer)) return answer
        toast.success(`${kit.name} is gone`)
        router.replace(paths.kits)
      }}
    />
  )
}

export { KitPage }
