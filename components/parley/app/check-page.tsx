"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { checkForm } from "@/lib/form-check"
import { useForm } from "@/components/parley/app/editor"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyFormCheck } from "@/components/parley/blocks/form-check"
import { ParleyPage } from "@/components/parley/blocks/page"
import { toast } from "@/components/ui/toast"

function CheckPage() {
  const { store } = useParley()
  const { form, select } = useForm()
  const router = useRouter()
  const checks = React.useMemo(() => checkForm(form.draft), [form.draft])
  return (
    <ParleyPage title="Can everyone answer it?" description="Some people listen to a form, zoom in, or use only the keyboard.">
      <ParleyFormCheck
        checks={checks}
        onShow={(about) => {
          if (about) select(about)
          router.push(paths.form(form.id, about ? "build" : "look"))
        }}
        onFix={(finding) => {
          store.changeDraft(form.id, finding.fixed!)
          toast.success("Fixed", { action: { label: "Undo", onClick: () => void store.travel(form.id, "undo") } })
        }}
      />
    </ParleyPage>
  )
}

export { CheckPage }
