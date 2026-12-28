"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import type { FormLandingContent } from "@/lib/form-landing"
import type { FormTheme } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { CheckIcon } from "@/components/icons/check"
import { ParleyLandingView } from "@/components/parley/blocks/landing-view"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleySelect } from "@/components/parley/ui/select"
import { FieldError } from "@/components/ui/field"

type ParleyLandingIdea = { id: string; name: string; about: string; content: FormLandingContent }

/** Starts a page: pick its form, and a ready-made page to change. Each one shows in the look of that form. */
function ParleyLandingIdeas({ ideas, forms, form: first, onMake }: { ideas: ParleyLandingIdea[]; forms: { id: string; name: string; theme: FormTheme }[]; /** The one that is picked at the start. */ form?: string; onMake: (idea: string, form: string) => SaveAnswer }) {
  const [form, setForm] = React.useState(forms.some((one) => one.id === first) ? first! : (forms[0]?.id ?? ""))
  const [idea, setIdea] = React.useState(ideas[0].id)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState("")
  const name = React.useId()
  const theme = (forms.find((one) => one.id === form) ?? forms[0])?.theme

  async function make(event: React.FormEvent) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError("")
    const done = await attempt(() => onMake(idea, form), "It was not made. Try again.")
    setPending(false)
    if (!done.ok) setError(done.message)
  }

  return (
    <form onSubmit={make} className="grid grid-cols-[minmax(0,1fr)] gap-7">
      <ParleySelect show label="Which form is it for?" className="w-full sm:max-w-80" options={forms.map((one) => ({ value: one.id, label: one.name }))} value={form} onValueChange={setForm} />
      <fieldset className="grid grid-cols-[minmax(0,1fr)]">
        <legend className="mb-3 text-[13.5px] font-medium">Start with</legend>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ideas.map((one) => (
            <label key={one.id} htmlFor={`${name}-${one.id}`} className="group relative flex cursor-pointer flex-col overflow-hidden rounded-(--card-radius) border border-line bg-surface transition-colors hover:border-line-strong has-checked:border-brand has-checked:shadow-[0_0_0_1px_var(--brand)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus)">
              <span aria-hidden inert className="block h-44 overflow-hidden border-b border-line" style={{ background: theme?.page }}>
                <span className="block w-[300%] origin-top-left scale-[.3334]">{theme && <ParleyLandingView main={false} content={one.content} theme={theme} form={<div className="h-40" />} />}</span>
              </span>
              <span className="flex items-start gap-3 bg-surface p-4">
                <span className="grid min-w-0 flex-1 gap-0.5 leading-snug">
                  <span className="text-[15px] font-medium">{one.name}</span>
                  <span className="text-ink-2">{one.about}</span>
                </span>
                <input id={`${name}-${one.id}`} type="radio" name={name} value={one.id} aria-label={one.name} checked={idea === one.id} onChange={() => setIdea(one.id)} className="sr-only" />
                <span aria-hidden className={cn("grid size-5 shrink-0 place-items-center rounded-full border [&_svg]:size-3", idea === one.id ? "border-brand bg-brand text-brand-ink" : "border-line-strong")}>{idea === one.id && <CheckIcon play="none" />}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-2">
        <FieldError>{error}</FieldError>
        <ParleyButton type="submit" size="lg" pending={pending} className="w-fit">Make the page</ParleyButton>
      </div>
    </form>
  )
}

export { ParleyLandingIdeas, type ParleyLandingIdea }
