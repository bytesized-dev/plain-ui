"use client"

import { useForm } from "@/components/parley/app/editor"
import { useParley } from "@/components/parley/app/store"
import { ParleyTranslateScreen } from "@/components/parley/screens/translate-screen"

function TranslatePage() {
  const { store } = useParley()
  const { form } = useForm()
  return <ParleyTranslateScreen content={form.draft} onEdit={(change, key) => store.changeDraft(form.id, change, key)} onTranslate={(language, texts) => store.api.translate(form.id, language, texts)} />
}

export { TranslatePage }
