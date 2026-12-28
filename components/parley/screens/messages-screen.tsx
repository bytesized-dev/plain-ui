"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { mailOf } from "@/lib/form-mail"
import { isAddress, type FormAnswer, type FormContent, type FormMailKind, type FormSentMail, type FormSettings } from "@/lib/form-model"
import { SendIcon } from "@/components/icons/send"
import { ParleyMailEditor } from "@/components/parley/blocks/mail-editor"
import { ParleyMailPreview } from "@/components/parley/blocks/mail-preview"
import { ParleyOwnWords } from "@/components/parley/blocks/own-words"
import { ParleySentMails } from "@/components/parley/blocks/sent-mails"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyViews } from "@/components/parley/ui/views"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

type ParleyMessagesView = "thanks" | "news" | "words" | "sent"

const VIEWS: { value: ParleyMessagesView; label: string }[] = [
  { value: "thanks", label: "Email to them" },
  { value: "news", label: "Email to you" },
  { value: "words", label: "Words of the form" },
  { value: "sent", label: "Sent" },
]

/** Everything a form says besides its questions: the email to the person who answered, the one to you, its fixed words, and what was sent. */
function ParleyMessagesScreen({ name, by, owner, content, live, settings, answer, view, onViewChange, onEdit, onSettings, onTest, mails, onLoadMails, onAgain, className }: {
  /** The name of the form. */
  name: string
  /** Who the emails are from. */
  by: string
  /** Your email address. */
  owner: string
  content: FormContent
  /** The form that people see now. The emails are about that one. */
  live?: FormContent
  settings: FormSettings
  /** A real answer to show the emails with. Without one they show where each answer goes. */
  answer?: Pick<FormAnswer, "values" | "hidden">
  view: ParleyMessagesView
  onViewChange: (view: ParleyMessagesView) => void
  onEdit: (content: FormContent, key?: string) => void
  onSettings: (change: Partial<FormSettings>) => void
  onTest: (kind: FormMailKind, to: string) => SaveAnswer
  /** Leave it out while they load. */
  mails?: FormSentMail[] | "failed"
  onLoadMails: () => void
  onAgain: (id: string) => SaveAnswer
  className?: string
}) {
  const [testing, setTesting] = React.useState(false)
  const about = live ?? content
  const kind = view === "news" ? "news" : "thanks"
  const mail = settings.mails?.[kind]
  const shown = React.useDeferredValue(mail)
  const ready = React.useMemo(() => {
    const parts = { kind, mail: shown, content: about, name, by, owner, language: kind === "news" ? "en" : about.language } as const
    return (answer && mailOf({ ...parts, answer })) || mailOf(parts)!
  }, [kind, shown, about, name, by, owner, answer])

  return (
    <div className={cn("flex min-h-0 min-w-0 flex-1 flex-col", className)}>
      <ParleyViews options={VIEWS} value={view} onValueChange={onViewChange} />
      {view === "thanks" || view === "news" ? (
        <div className="grid min-h-0 flex-1 auto-rows-max overflow-y-auto lg:auto-rows-fr lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:overflow-hidden">
          <div className="grid min-h-0 content-start gap-5 p-4 lg:overflow-y-auto lg:border-e lg:border-line lg:p-6 lg:pb-14">
            <header>
              <h2 className="text-[22px] font-medium tracking-[-0.01em]">{kind === "thanks" ? "Email to them" : "Email to you"}</h2>
              <p className="text-ink-2">{kind === "thanks" ? "It goes out as soon as someone sends the form." : "So you know that someone answered."} Changes count right away.</p>
            </header>
            <ParleyMailEditor key={kind} kind={kind} content={about} mail={mail} owner={owner} on={kind === "thanks" ? settings.copy : settings.notify} onOn={(on) => onSettings(kind === "thanks" ? { copy: on } : { notify: on })} onChange={(next) => onSettings({ mails: { ...settings.mails, [kind]: next } })} />
          </div>
          <div className="grid min-h-0 content-start gap-4 bg-canvas p-4 max-lg:border-t max-lg:border-line lg:overflow-y-auto lg:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-ink-2">{answer ? "With your newest answer in it." : "Real answers go where the brackets are."}</p>
              <ParleyButton kind="outline" size="sm" onClick={() => setTesting(true)}>
                <SendIcon />
                Send a test
              </ParleyButton>
            </div>
            <ParleyMailPreview mail={ready} to="The person who answered" title={kind === "thanks" ? "The email to them" : "The email to you"} className="mx-auto w-full max-w-[680px]" />
          </div>
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto grid w-full max-w-[820px] grid-cols-[minmax(0,1fr)] gap-6 px-4 pt-6 pb-14 md:px-8 md:pt-8">
            <header>
              <h2 className="text-[22px] font-medium tracking-[-0.01em]">{view === "words" ? "Words of the form" : "Sent"}</h2>
              <p className="text-[15px] text-ink-2">{view === "words" ? "Say it your way. People see it when you publish." : "Every email this form has sent, and if it arrived."}</p>
            </header>
            {view === "words" ? (
              <ParleyOwnWords content={content} onEdit={onEdit} />
            ) : mails === "failed" ? (
              <div className="grid justify-items-start gap-3">
                <p>The list did not load. Your emails still go out.</p>
                <ParleyButton kind="outline" onClick={onLoadMails}>Try again</ParleyButton>
              </div>
            ) : mails ? (
              <ParleySentMails mails={mails} onAgain={onAgain} />
            ) : (
              <Spinner className="size-5" label="Loading the emails" />
            )}
          </div>
        </div>
      )}
      <ParleyFormDialog
        open={testing}
        onOpenChange={setTesting}
        title="Send a test"
        description="The email the way it is now, to one address."
        submit="Send it"
        onSubmit={async (form) => {
          const to = String(form.get("to") ?? "").trim()
          if (!isAddress(to)) return { error: "Write one email address." }
          const sent = await attempt(() => onTest(kind, to), "It was not sent. Try again.")
          if (!sent.ok) return { error: sent.message }
          toast.success(`Sent to ${to}`)
        }}
      >
        <ParleyField name="to" label="Send it to" type="email" autoComplete="email" defaultValue={owner} />
      </ParleyFormDialog>
    </div>
  )
}

export { ParleyMessagesScreen, type ParleyMessagesView }
