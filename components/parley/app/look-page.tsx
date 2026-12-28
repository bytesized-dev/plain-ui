"use client"

import { kitState, themeOfKit } from "@/lib/form-kit"
import { useForm } from "@/components/parley/app/editor"
import { useParley } from "@/components/parley/app/store"
import { THEMES } from "@/components/parley/app/themes"
import { ParleyLookScreen } from "@/components/parley/screens/look-screen"
import { toast } from "@/components/ui/toast"

function LookPage() {
  const { data, store } = useParley()
  const { form } = useForm()
  const kits = data?.kits ?? []
  const kit = kits.find((one) => one.id === form.draft.theme.id)
  return (
    <main className="flex min-h-0 flex-1">
      <ParleyLookScreen
        content={form.draft}
        themes={THEMES}
        kits={kits.map(themeOfKit)}
        kitChanged={!!kit && kitState(form.draft, kit) === "old"}
        onEdit={(content, key) => store.changeDraft(form.id, content, key)}
        onKeepKit={async (name) => {
          const { page, ink, answer, button } = form.draft.theme
          const made = await store.addKit({ name, theme: form.draft.theme, colours: [...new Set([button, answer, ink, page])] })
          if ("error" in made) return made
          store.changeDraft(form.id, (content) => ({ ...content, theme: themeOfKit(made) }))
          toast.success(`${name} is with your brand kits`)
        }}
        onUpload={store.api.sendPicture}
      />
    </main>
  )
}

export { LookPage }
