"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { attempt, type SaveAnswer } from "@/lib/block-utils"
import type { FormWords } from "@/lib/form-words"
import type { FormContent, FormTheme } from "@/lib/form-model"
import { ParleyPlayer } from "@/components/parley/blocks/player"
import { lostBox, ParleyArt } from "@/components/parley/ui/art"
import { ParleyLogo } from "@/components/parley/ui/logo"
import { answerLine, themeStyle } from "@/components/parley/ui/theme"
import { FieldError } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"

/** The page behind the link of a form. It is only the form, and fills the window of a phone also when its bars move. */
function ParleyFormScreen(props: Omit<React.ComponentProps<typeof ParleyPlayer>, "className"> & { content: FormContent }) {
  return (
    <main style={{ background: props.content.theme.page }} className="h-dvh">
      <ParleyPlayer focus {...props} />
    </main>
  )
}

/* The pages before a form: the same middle for each, in the look of the form when there is one. */
function Before({ theme, lang, children }: { theme?: FormTheme; lang?: string; children: React.ReactNode }) {
  return (
    <main lang={lang} style={theme && themeStyle(theme)} className="grid min-h-dvh place-content-center justify-items-center gap-3 bg-page p-6 text-center">
      {theme?.logo && <ParleyLogo logo={theme.logo} className="mb-3" />}
      {theme?.picture && (
        <div aria-hidden className={cn("mb-3 h-28 w-40 overflow-hidden rounded-(--corner)", lostBox)}>
          <ParleyArt src={theme.picture} />
        </div>
      )}
      {children}
    </main>
  )
}
const title = "max-w-[22ch] text-[30px] leading-tight font-medium tracking-[-0.02em] text-balance"
const text = "max-w-[44ch] text-[17px] leading-relaxed text-pretty text-ink-2"

/** What someone sees instead of the form: it is closed, not open yet, answered already, or the link is not right. */
function ParleyClosedScreen({ title: says, text: more, focus = false, theme, lang, children }: { title: string; text: string; /** It took the place of another page, so its heading gets the focus. */ focus?: boolean; /** The look of the form, when there is one. */ theme?: FormTheme; /** The language of the words. */ lang?: string; children?: React.ReactNode }) {
  const heading = React.useRef<HTMLHeadingElement>(null)
  React.useEffect(() => {
    if (focus) heading.current?.focus()
  }, [focus])
  return (
    <Before theme={theme} lang={lang}>
      <h1 ref={heading} tabIndex={-1} className={cn(title, "outline-none")}>{says}</h1>
      <p className={text}>{more}</p>
      {children}
    </Before>
  )
}

/** Asks for the password of a form. `onOpen` answers `{ error }` when it is not right. */
function ParleyLockedScreen({ words, onOpen, theme, lang, children }: { words: Pick<FormWords, "locked" | "lockedText" | "password" | "openIt" | "needed" | "tryAgain">; onOpen: (password: string) => SaveAnswer; theme?: FormTheme; lang?: string; focus?: boolean; children?: React.ReactNode }) {
  const [error, setError] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const field = React.useRef<HTMLInputElement>(null)
  const id = React.useId()

  async function open(event: React.FormEvent) {
    event.preventDefault()
    if (pending) return
    const password = field.current!.value
    setError(password ? "" : words.needed)
    if (password) {
      setPending(true)
      const done = await attempt(() => onOpen(password), words.tryAgain)
      setPending(false)
      if (done.ok) return
      setError(done.message)
    }
    field.current?.select()
  }

  return (
    <Before theme={theme} lang={lang}>
      <h1 className={title}>{words.locked}</h1>
      <p className={text}>{words.lockedText}</p>
      <form noValidate onSubmit={open} className="mt-4 grid w-[min(20rem,calc(100vw-3rem))] gap-5 text-start">
        <div className="grid gap-1.5">
          <label htmlFor={id} className="text-[14px] text-ink-2">{words.password}</label>
          <input ref={field} id={id} type="password" autoComplete="off" maxLength={100} aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-error` : undefined} className={answerLine} />
          <FieldError id={`${id}-error`}>{error}</FieldError>
        </div>
        <button type="submit" aria-disabled={pending || undefined} className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-(--corner) bg-(--button) px-6 text-[17px] font-semibold text-(--button-ink) transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus)">
          {pending && <Spinner className="size-4" />}
          {words.openIt}
        </button>
      </form>
      {children}
    </Before>
  )
}

export { ParleyClosedScreen, ParleyFormScreen, ParleyLockedScreen }
