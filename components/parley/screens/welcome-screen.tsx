"use client"

import * as React from "react"

import { useFlow, useStepShown } from "@/lib/block-hooks"
import { attempt, type SaveAnswer } from "@/lib/block-utils"
import type { FormTheme } from "@/lib/form-model"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { PlusIcon } from "@/components/icons/plus"
import { stageLook } from "@/components/parley/look"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyChips, type ParleyChip } from "@/components/parley/ui/chips"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyMarkBar } from "@/components/parley/ui/mark"
import { ParleyThemeCard } from "@/components/parley/ui/theme"
import { FieldError } from "@/components/ui/field"

type Step = "you" | "uses" | "start"
/* The photo beside each step. Change them to yours. */
const PHOTOS = ["/samples/parley/bottles.webp", "/samples/parley/leaves.webp", "/samples/parley/wheel.webp"]
type ParleySuggestion = { id: string; name: string; about: string; theme: FormTheme }

/** After a new account: who they are, what they make forms for, and a first form that fits. */
function ParleyWelcomeScreen({ name: given = "", uses, suggest, onDone }: { name?: string; uses: ParleyChip[]; /** The forms that fit what they picked. */ suggest: (uses: string[]) => ParleySuggestion[]; /** `start` is the id of a form to start from, or empty for a form of their own. */ onDone: (answers: { name: string; organization: string; uses: string[]; start: string }) => SaveAnswer }) {
  const { step, visit, go } = useFlow<Step>("you")
  const [name, setName] = React.useState(given)
  const [organization, setOrganization] = React.useState("")
  const [picked, setPicked] = React.useState<string[]>([])
  const [pending, setPending] = React.useState<string>()
  const [error, setError] = React.useState("")
  const title = React.useRef<HTMLHeadingElement>(null)
  useStepShown(visit, () => title.current?.focus())
  const steps: Step[] = ["you", "uses", "start"]
  const at = steps.indexOf(step)

  async function finish(start: string) {
    if (pending !== undefined) return
    setPending(start)
    setError("")
    const done = await attempt(() => onDone({ name: name.trim(), organization: organization.trim(), uses: picked, start }), "It was not saved. Try again.")
    if (done.ok) return
    setPending(undefined)
    setError(done.message)
  }
  const heading = "text-[30px] leading-tight font-medium tracking-[-0.02em] text-balance outline-none"

  return (
    <main className="grid min-h-dvh bg-page p-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col pb-4">
        {/* From the corner of the window, as in the app. */}
        <ParleyMarkBar className="-mx-3 -mt-3">
          <p className="text-[13px] text-ink-2 tabular-nums">Step {at + 1} of 3</p>
        </ParleyMarkBar>
        <div className="m-auto w-[calc(100%-1.5rem)] max-w-[460px] py-10">
          {step === "you" && (
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                if (!name.trim()) return setError("Write your name. It is on the emails you send.")
                setError("")
                go("uses")
              }}
              className="grid gap-6"
            >
              <h1 ref={title} tabIndex={-1} className={heading}>Nice to meet you</h1>
              <ParleyField label="Your name" autoComplete="name" maxLength={80} value={name} error={error} onChange={(event) => (setName(event.target.value), setError(""))} />
              <ParleyField label="Where you work" autoComplete="organization" maxLength={80} hint="Leave it empty if the forms are only for you." value={organization} onChange={(event) => setOrganization(event.target.value)} />
              <ParleyButton type="submit" size="lg" className="w-fit">Go on</ParleyButton>
            </form>
          )}
          {step === "uses" && (
            <div className="grid gap-6">
              <div className="grid gap-2">
                <h1 ref={title} tabIndex={-1} className={heading}>What will you use forms for?</h1>
                <p className="text-[15px] text-ink-2">Pick as many as you like. We look for a form that fits.</p>
              </div>
              <ParleyChips label="What you use forms for" chips={uses} value={picked} onValueChange={setPicked} />
              <div className="flex gap-2">
                <ParleyButton kind="quiet" size="lg" onClick={() => go("you")}>
                  <ArrowLeftIcon />
                  Back
                </ParleyButton>
                <ParleyButton size="lg" onClick={() => go("start")}>{picked.length ? "Go on" : "Skip"}</ParleyButton>
              </div>
            </div>
          )}
          {step === "start" && (
            <div className="grid gap-6">
              <div className="grid gap-2">
                <h1 ref={title} tabIndex={-1} className={heading}>Start with one of these</h1>
                <p className="text-[15px] text-ink-2">It opens so you can change it. Nobody sees it before you publish it.</p>
              </div>
              <ul className="grid gap-3">
                {suggest(picked).map((one) => (
                  <li key={one.id}>
                    <button type="button" aria-disabled={pending !== undefined || undefined} onClick={() => finish(one.id)} className="flex w-full cursor-pointer items-stretch overflow-hidden rounded-(--card-radius) border border-line bg-surface text-start hover:border-line-strong focus-ring aria-disabled:opacity-60">
                      <ParleyThemeCard theme={one.theme} className="w-32 shrink-0 border-e border-line max-sm:hidden" />
                      <span className="grid content-center gap-0.5 p-4">
                        <span className="text-[15px] font-medium">{pending === one.id ? "Opening it" : one.name}</span>
                        <span className="text-ink-2">{one.about}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <FieldError>{error}</FieldError>
              <div className="flex flex-wrap gap-2">
                <ParleyButton kind="quiet" size="lg" onClick={() => go("uses")}>
                  <ArrowLeftIcon />
                  Back
                </ParleyButton>
                <ParleyButton kind="outline" size="lg" pending={pending === ""} onClick={() => finish("")}>
                  <PlusIcon />
                  Start empty
                </ParleyButton>
              </div>
            </div>
          )}
        </div>
      </div>
      <div aria-hidden className={`${stageLook} group/photo relative hidden overflow-hidden rounded-[20px] lg:block`}>
        {/* It stays in view when the page is long. */}
        <div className="sticky top-3 h-[calc(100dvh-1.5rem)]">
          <ParleyArt key={at} src={PHOTOS[at]} />
          {/* The pattern of the app, while there is no photo. */}
          <div className="hidden size-full group-has-[[data-lost]]/photo:block"><ParleyArt src="art:tiles" /></div>
        </div>
      </div>
    </main>
  )
}

export { ParleyWelcomeScreen, type ParleySuggestion }
