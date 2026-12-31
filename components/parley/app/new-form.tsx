"use client"

import { useRouter, useSearchParams } from "next/navigation"

import type { FormContent } from "@/lib/form-model"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { TEMPLATE_GROUPS, TEMPLATES } from "@/components/parley/app/templates"
import { ParleyStartScreen } from "@/components/parley/screens/start-screen"
import { ParleyTemplatesScreen } from "@/components/parley/screens/templates-screen"

/** Makes a form and opens it. Answers why, when it did not work. */
function useNewForm() {
  const { store } = useParley()
  const router = useRouter()
  return async (name: string, content?: Partial<FormContent>, space?: string) => {
    const made = await store.addForm(name, content, space)
    if ("error" in made) return made
    router.push(paths.form(made.id))
  }
}

function StartPage() {
  const { data, store } = useParley()
  const router = useRouter()
  const make = useNewForm()
  const space = useSearchParams().get("space") ?? undefined
  if (!data) return null
  const inSpace = data.spaces.some((one) => one.id === space) ? space : undefined
  return (
    <ParleyStartScreen
      templatesHref={paths.templates}
      closeHref={inSpace ? paths.space(inSpace) : paths.home}
      onNavigate={(href) => router.push(href)}
      onBlank={(name) => make(name, undefined, inSpace)}
      onPaste={(name, questions) => make(name, { questions }, inSpace)}
      onDescribe={async (words) => {
        const written = await store.api.describeForm(words)
        return "error" in written ? written : make(written.name, written.content, inSpace)
      }}
    />
  )
}

const SHOWN = TEMPLATES.map((one) => ({ ...one, questions: one.content.questions.length, theme: one.content.theme, title: one.content.welcome?.title || one.content.questions[0]?.title }))

function TemplatesPage() {
  const router = useRouter()
  const make = useNewForm()
  const open = useSearchParams().get("open") ?? ""
  return (
    <ParleyTemplatesScreen
      start={SHOWN.some((one) => one.id === open) ? open : ""}
      templates={SHOWN}
      groups={TEMPLATE_GROUPS}
      onClose={() => open && router.replace(paths.templates, { scroll: false })}
      onUse={(id) => {
        const one = TEMPLATES.find((template) => template.id === id)!
        return make(one.name, structuredClone(one.content))
      }}
    />
  )
}

export { StartPage, TemplatesPage }
