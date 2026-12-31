"use client"

import * as React from "react"

import { useFlow, useStepShown } from "@/lib/block-hooks"
import { attempt, type SaveAnswer } from "@/lib/block-utils"
import type { FormTheme } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ArrowRightIcon } from "@/components/icons/arrow-right"
import { CheckIcon } from "@/components/icons/check"
import { ChevronDownIcon } from "@/components/icons/chevron-down"
import { ChevronUpIcon } from "@/components/icons/chevron-up"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import type { ParleyChip } from "@/components/parley/ui/chips"
import { ParleyMark } from "@/components/parley/ui/mark"
import { answerBox, answerInput, answerLine } from "@/components/parley/ui/theme"
import { FieldError } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"

type ParleySuggestion = { id: string; name: string; about: string; theme: FormTheme }

const STEPS = ["name", "work", "uses", "start"] as const
type Step = (typeof STEPS)[number]
/* The questions in three parts, as the bar at the top shows them, each with a photo beside it. Change the photos to yours. */
const PARTS: { label: string; steps: readonly Step[]; photo: string }[] = [
  { label: "About you", steps: ["name", "work"], photo: "/samples/parley/bottles.webp" },
  { label: "What it is for", steps: ["uses"], photo: "/samples/parley/leaves.webp" },
  { label: "Your first form", steps: ["start"], photo: "/samples/parley/wheel.webp" },
]
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

/** After a new account: one question at a time, asked the way the forms ask. Who they are, what they make forms for, and a first form that fits. */
function ParleyWelcomeScreen({ name: given = "", uses, suggest, onDone }: { name?: string; uses: ParleyChip[]; /** The forms that fit what they picked. */ suggest: (uses: string[]) => ParleySuggestion[]; /** `start` is the id of a form to start from, or empty for a form of their own. */ onDone: (answers: { name: string; organization: string; uses: string[]; start: string }) => SaveAnswer }) {
  const { step, visit, go } = useFlow<Step>("name")
  const [name, setName] = React.useState(given)
  const [organization, setOrganization] = React.useState("")
  const [picked, setPicked] = React.useState<string[]>([])
  const [pending, setPending] = React.useState<string>()
  const [error, setError] = React.useState("")
  const root = React.useRef<HTMLFormElement>(null)
  const id = React.useId()
  const at = STEPS.indexOf(step)
  const part = PARTS.findIndex((one) => one.steps.includes(step))
  /* A question to write in is ready to be written in. Any other one is read out first. */
  useStepShown(visit, () => {
    setError("")
    const all = root.current
    ;(all?.querySelector<HTMLElement>("input[type=text]") ?? all?.querySelector("h1"))?.focus()
  })

  async function finish(start: string) {
    if (pending !== undefined) return
    setPending(start)
    setError("")
    const done = await attempt(() => onDone({ name: name.trim(), organization: organization.trim(), uses: picked, start }), "It was not saved. Try again.")
    if (done.ok) return
    setPending(undefined)
    setError(done.message)
  }
  function goOn() {
    if (step === "name" && !name.trim()) {
      setError("Write your name. It is on the emails you send.")
      root.current?.querySelector("input")?.focus()
    } else if (at < STEPS.length - 1) go(STEPS[at + 1])
  }
  const starts = step === "start" ? [...suggest(picked).map((one) => ({ id: one.id, label: one.name, hint: one.about })), { id: "", label: "Start empty", hint: "Write your own questions." }] : []
  const toggle = (use: string) => setPicked((all) => (all.includes(use) ? all.filter((one) => one !== use) : [...all, use]))

  /* The letters pick, as they do in a form. Enter goes on. */
  function onKeyDown(event: React.KeyboardEvent) {
    if (event.nativeEvent.isComposing || event.metaKey || event.ctrlKey || event.altKey || event.repeat) return
    const place = event.target as HTMLElement
    if (place.matches("input[type=text]")) return
    if (step === "uses" && event.key === "Enter" && !place.closest("button")) {
      event.preventDefault()
      return goOn()
    }
    const n = event.key.length === 1 ? LETTERS.indexOf(event.key.toUpperCase()) : -1
    if (n < 0) return
    if (step === "uses" && uses[n]) toggle(uses[n].id)
    else if (step === "start" && starts[n]) void finish(starts[n].id)
  }

  const says = {
    name: { title: "What is your name?", text: "It is on the emails you send." },
    work: { title: "Where do you work?", text: "Leave it empty if the forms are only for you." },
    uses: { title: "What will you use forms for?", text: "Pick as many as you like. We look for a form that fits." },
    start: { title: "Which form do you want to start with?", text: "It opens so you can change it. Nobody sees it before you publish it." },
  }[step]
  const line = { type: "text", maxLength: 80, "aria-labelledby": `${id}-title`, "aria-describedby": `${id}-text ${id}-error`, className: answerLine }

  return (
    <main className="grid min-h-dvh bg-page p-2 sm:p-3 lg:grid-cols-2 lg:gap-3">
      <div className="flex min-w-0 flex-col">
        <header className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-3 px-3 pt-1 pb-3">
          <ParleyMark className="text-[16px]" />
          <ol aria-label="Steps" className="flex items-center gap-1.5 md:gap-2">
            {PARTS.map(({ label }, n) => (
              <li key={label} aria-current={n === part ? "step" : undefined} className={cn("flex items-center gap-2 text-[13.5px]", n > 0 && "before:me-0.5 before:h-px before:w-3 before:bg-line-strong", n === part ? "font-medium" : "text-ink-2")}>
                <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full text-[12.5px] font-medium tabular-nums", n === part ? "bg-ink text-page" : "bg-fill text-ink-2", n < part && "bg-(--tint) text-(--tint-ink)")}>
                  {n < part ? <CheckIcon play="none" className="size-3.5" /> : n + 1}
                </span>
                <span className={cn(n !== part && "max-md:sr-only lg:max-xl:sr-only")}>{label}</span>
                {n < part && <span className="sr-only">, done</span>}
              </li>
            ))}
          </ol>
        </header>
        <form
          ref={root}
          noValidate
          aria-labelledby={`${id}-title`}
          onKeyDown={onKeyDown}
          onSubmit={(event) => {
            event.preventDefault()
            goOn()
          }}
          className="relative flex flex-1 flex-col px-5 pt-10 pb-24 [--corner:8px] [--fill:var(--surface)] [--scale:1] sm:px-10"
        >
          <div key={step} className="m-auto w-full max-w-[560px] motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-4 max-sm:mt-0">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
              <span aria-hidden className="flex h-8 items-center gap-1 text-[16px] text-brand tabular-nums">
                {at + 1}
                <ArrowRightIcon play="none" className="size-3.5 rtl:-scale-x-100" />
              </span>
              <h1 id={`${id}-title`} tabIndex={-1} className="text-[24px] leading-8 font-medium tracking-[-0.015em] text-balance outline-none">{says.title}</h1>
              <p id={`${id}-text`} className="col-start-2 mt-1.5 text-[17px] leading-relaxed text-pretty text-ink-2">{says.text}</p>
              <div className="col-start-2 mt-7 grid justify-items-start gap-5 max-sm:col-span-2 max-sm:col-start-1">
                {step === "name" && <input {...line} autoComplete="name" value={name} placeholder="Type your name here" aria-invalid={!!error || undefined} onChange={(event) => (setName(event.target.value), setError(""))} />}
                {step === "work" && <input {...line} autoComplete="organization" value={organization} placeholder="Type the name here" onChange={(event) => setOrganization(event.target.value)} />}
                {step === "uses" && (
                  <div role="group" aria-labelledby={`${id}-title`} className="grid w-full gap-2 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
                    {uses.map((use, n) => (
                      <label key={use.id} className={answerBox}>
                        <input type="checkbox" checked={picked.includes(use.id)} onChange={() => toggle(use.id)} className={answerInput} />
                        <Letter>{LETTERS[n]}</Letter>
                        <span className="min-w-0 flex-1">{use.label}</span>
                        <CheckIcon aria-hidden play="none" className="size-4 shrink-0 opacity-0 group-has-checked/pick:opacity-100" />
                      </label>
                    ))}
                  </div>
                )}
                {step === "start" && (
                  <ul className="grid w-full gap-2">
                    {starts.map((one, n) => (
                      <li key={one.id}>
                        <button type="button" aria-disabled={pending !== undefined || undefined} onClick={() => void finish(one.id)} className={cn(answerBox, "w-full text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus) aria-disabled:cursor-default", pending !== undefined && pending !== one.id && "opacity-60")}>
                          <Letter>{LETTERS[n]}</Letter>
                          <span className="min-w-0 flex-1">
                            {one.label}
                            <span className="block text-[14px] text-ink-2">{one.hint}</span>
                          </span>
                          {pending === one.id && <Spinner className="size-4" label="Opening it" />}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <FieldError id={`${id}-error`}>{error}</FieldError>
                {step !== "start" && (
                  <div className="flex items-center gap-3">
                    <ParleyButton type="submit" size="lg">
                      {step === "name" || (step === "work" ? organization.trim() : picked.length) ? "Go on" : "Skip"}
                    </ParleyButton>
                    <p aria-hidden className="text-[13px] text-ink-2 pointer-coarse:hidden">press <b className="font-semibold">Enter ↵</b></p>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="absolute end-4 bottom-4 flex gap-1.5 sm:end-5 sm:bottom-5">
            <ParleyIconButton label="Back" side="top" kind="outline" aria-disabled={at === 0 || pending !== undefined || undefined} className="aria-disabled:opacity-40" onClick={() => at > 0 && pending === undefined && go(STEPS[at - 1])}>
              <ChevronUpIcon />
            </ParleyIconButton>
            <ParleyIconButton label="Next" side="top" kind="outline" aria-disabled={step === "start" || undefined} className="aria-disabled:opacity-40" onClick={goOn}>
              <ChevronDownIcon />
            </ParleyIconButton>
          </div>
        </form>
      </div>
      <div aria-hidden className="group/photo relative hidden min-h-0 overflow-hidden rounded-[20px] bg-canvas lg:block">
        {/* It stays in view when the questions are long. */}
        <div className="sticky top-3 h-[calc(100dvh-1.5rem)]">
          <ParleyArt key={PARTS[part].photo} src={PARTS[part].photo} className="motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in" />
          <Sample />
        </div>
      </div>
    </main>
  )
}

/** What a form looks like. It stands beside the questions while there is no photo. */
const Sample = () => (
  <div className="hidden h-full place-items-center p-10 [--corner:8px] [--scale:1] group-has-[[data-lost]]/photo:grid">
    <div className="grid w-full max-w-[420px] gap-2 rounded-(--card-radius) border border-line bg-surface p-7">
      <p className="mb-3 text-[20px] font-medium tracking-[-0.01em]">How was your visit?</p>
      {["I will come again", "It was fine", "Not for me"].map((label, n) => (
        <span key={label} className={cn(answerBox, "cursor-default", n === 0 && "border-brand bg-(--tint) hover:bg-(--tint)")}>
          <Letter>{LETTERS[n]}</Letter>
          {label}
        </span>
      ))}
    </div>
  </div>
)

/** The key that picks a choice. */
const Letter = ({ children }: { children: string }) => (
  <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-[6px] border border-line-field bg-page text-[12px] font-semibold group-has-checked/pick:border-brand group-has-checked/pick:bg-brand group-has-checked/pick:text-brand-ink">{children}</span>
)

export { ParleyWelcomeScreen, type ParleySuggestion }
