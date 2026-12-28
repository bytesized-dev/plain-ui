"use client"

import * as React from "react"

import { attempt } from "@/lib/block-utils"
import { idsIn, nameIn, type FormContent, type FormTranslation } from "@/lib/form-model"
import { lostNames, shareDone, textsIn, textState, type FormText } from "@/lib/form-translate"
import { FORM_LANGUAGES } from "@/lib/form-words"
import { PlusIcon } from "@/components/icons/plus"
import { SparklesIcon } from "@/components/icons/sparkles"
import { TrashIcon } from "@/components/icons/trash"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm } from "@/components/parley/ui/dialog"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleyField, ParleyTextArea } from "@/components/parley/ui/field"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { ParleyMeter } from "@/components/parley/ui/meter"
import { ParleySegment } from "@/components/parley/ui/segment"
import { ParleyTag } from "@/components/parley/ui/tag"
import { toast } from "@/components/ui/toast"

const sayLanguage = (value: string) => FORM_LANGUAGES.find((one) => one.value === value)?.label ?? value

/** The same form in other languages: every text beside its translation, with what is still missing. People see a new language after the next publish. */
function ParleyTranslateScreen({ content, onEdit, onTranslate }: {
  content: FormContent
  /** Gets a function that changes the form as it is by then: a translation can take a while, and someone may have gone on writing. */
  onEdit: (change: (now: FormContent) => FormContent, key?: string) => void
  /** Translates texts by machine. Answers them by their key. */
  onTranslate?: (language: string, texts: Pick<FormText, "key" | "text">[]) => Promise<Record<string, string> | { error: string }>
}) {
  const { translations = {}, language: first } = content
  const languages = Object.keys(translations).filter((one) => one !== first)
  const [picked, setPicked] = React.useState<string>()
  const [show, setShow] = React.useState<"all" | "todo">("all")
  /* The rows that were to do when this was picked. One that is written now stays, so it does not go away under someone's hands. */
  const [todo, setTodo] = React.useState<string[]>([])
  const [pending, setPending] = React.useState(false)
  const [asking, setAsking] = React.useState(false)

  const language = picked && languages.includes(picked) ? picked : languages[0]
  const translation = translations[language] ?? {}
  const texts = textsIn(content)
  const open = (list = translation) => texts.filter((one) => textState(one, list) !== "done").map((one) => one.key)
  const left = FORM_LANGUAGES.filter((one) => one.value !== first && !languages.includes(one.value))
  const names = new Map<string, string>([["welcome", "Welcome"], ...content.questions.map((one, n): [string, string] => [one.id, `Question ${n + 1}`]), ...content.endings.map((one, n): [string, string] => [one.id, content.endings.length > 1 ? `Ending ${n + 1}` : "Ending"])])
  const shown = show === "all" ? texts : texts.filter((one) => todo.includes(one.key))
  const parts = [...new Set(shown.map((one) => one.about))]

  const put = (texts: FormTranslation, key?: string) => onEdit((now) => ({ ...now, translations: { ...now.translations, [language]: { ...now.translations?.[language], ...texts } } }), key)
  function add(value: string) {
    onEdit((now) => ({ ...now, translations: { ...now.translations, [value]: {} } }))
    setPicked(value)
    setShow("all")
  }
  async function translate() {
    if (pending || !onTranslate) return
    const asked = texts.filter((one) => open().includes(one.key))
    if (!asked.length) return void toast("Everything is translated already")
    setPending(true)
    let found: Record<string, string> = {}
    const done = await attempt(async () => {
      const answer = await onTranslate(language, asked.map(({ key, text }) => ({ key, text })))
      if ("error" in answer) return { error: answer.error }
      found = answer
    }, "It was not translated. Try again.")
    setPending(false)
    if (!done.ok) return void toast.error(done.message)
    const good = asked.filter((one) => found[one.key]?.trim())
    onEdit((now) => {
      const later = now.translations?.[language]
      if (!later) return now
      /* What someone wrote while it was on its way is theirs. */
      const mine = good.filter((one) => textState(one, later) !== "done")
      return { ...now, translations: { ...now.translations, [language]: { ...later, ...Object.fromEntries(mine.map((one) => [one.key, { text: found[one.key], from: one.text }])) } } }
    })
    toast.success(`${good.length} ${good.length === 1 ? "text" : "texts"} translated${good.length < asked.length ? `. ${asked.length - good.length} are still to do.` : ". Read them once before you publish."}`)
  }

  const more = left.length > 0 && (
    <ParleyMenu>
      <ParleyMenuTrigger asChild>
        <ParleyButton kind={languages.length ? "outline" : "solid"}>
          <PlusIcon />
          Add a language
        </ParleyButton>
      </ParleyMenuTrigger>
      <ParleyMenuContent align={languages.length ? "end" : "center"}>
        {left.map((one) => (
          <ParleyMenuItem key={one.value} onSelect={() => add(one.value)}>{one.label}</ParleyMenuItem>
        ))}
      </ParleyMenuContent>
    </ParleyMenu>
  )
  if (!languages.length)
    return (
      <ParleyPage title="Languages" description={`This form is in ${sayLanguage(first)}.`}>
        <ParleyEmpty title="Ask in more than one language" action={more}>People get the one of their browser, and can change it. All answers land in the same place.</ParleyEmpty>
      </ParleyPage>
    )
  return (
    <ParleyPage title="Languages" description={`Written in ${sayLanguage(first)}. People get the language of their browser, and can change it.`} wide action={more}>
      <div className="flex flex-wrap items-center gap-3">
        <ParleySegment label="Language" options={languages.map((one) => ({ value: one, label: sayLanguage(one) }))} value={language} onValueChange={(next) => { setPicked(next); setShow("all") }} />
        <ParleySegment label="Which texts" options={[{ value: "all", label: "All" }, { value: "todo", label: `To do (${open().length})` }]} value={show} onValueChange={(next) => { setTodo(open()); setShow(next) }} />
        <div className="flex gap-2 sm:ms-auto">
          {onTranslate && (
            <ParleyButton kind="tint" pending={pending} onClick={() => void translate()}>
              {!pending && <SparklesIcon />}
              Translate the rest
            </ParleyButton>
          )}
          <ParleyIconButton label={`Take out ${sayLanguage(language)}`} kind="outline" onClick={() => setAsking(true)}>
            <TrashIcon />
          </ParleyIconButton>
        </div>
      </div>
      <ParleyMeter goal label={sayLanguage(language)} used={Math.round(shareDone(content, language) * texts.length)} limit={texts.length} unit="texts" className="*:data-[slot=meter-track]:bg-fill" />
      {parts.length === 0 && <ParleyEmpty title={texts.length ? "Nothing is left to do" : "There is nothing to translate yet"}>{texts.length ? "Read it once in the preview, then publish." : "Write some questions first."}</ParleyEmpty>}
      {parts.map((about) => (
        <section key={about} aria-label={names.get(about)} className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <h2 className="text-[15px] font-semibold">{names.get(about)}</h2>
          <div className="divide-y divide-line rounded-(--card-radius) border border-line bg-surface">
            {shown.filter((one) => one.about === about).map((one) => (
              <Row
                key={`${language}-${one.key}`}
                one={one}
                content={content}
                language={language}
                translation={translation}
                onChange={(text) => put({ [one.key]: { text, from: one.text } }, `${language}-${one.key}`)}
              />
            ))}
          </div>
        </section>
      ))}
      <ParleyConfirm
        open={asking}
        onOpenChange={setAsking}
        title={`Take out ${sayLanguage(language)}?`}
        description="Its texts are gone from this form. Undo brings them back. What people answered in it stays."
        action="Take it out"
        onConfirm={() => {
          onEdit(({ translations: now = {}, ...form }) => {
            const rest = Object.fromEntries(Object.entries(now).filter(([one]) => one !== language))
            return { ...form, ...(Object.keys(rest).length && { translations: rest }) }
          })
        }}
      />
    </ParleyPage>
  )
}

function Row({ one, content, language, translation, onChange }: { one: FormText; content: FormContent; language: string; translation: FormTranslation; onChange: (text: string) => void }) {
  const state = textState(one, translation)
  const text = translation[one.key]?.text ?? ""
  const lost = text.trim() ? lostNames(one.text, text) : []
  const Field = one.long || one.text.length > 60 ? ParleyTextArea : ParleyField
  /* Someone who writes sees the number of an answer. What is kept is its id. */
  const shown = (value: string) => nameIn(value, content)
  return (
    <div className="grid gap-x-6 gap-y-2 p-4 md:grid-cols-2 md:p-5">
      <div className="min-w-0">
        <p className="flex min-h-6 flex-wrap items-center gap-2 text-[13px] text-ink-2">
          {one.place}
          {state === "old" && <ParleyTag tone="warn">Changed since</ParleyTag>}
        </p>
        <p lang={content.language} className="leading-relaxed wrap-anywhere whitespace-pre-line">{shown(one.text)}</p>
      </div>
      <div className="grid min-w-0 content-start gap-2">
        <Field
          label={`${one.place} in ${sayLanguage(language)}`}
          hideLabel
          lang={language}
          maxLength={3000}
          value={shown(text)}
          placeholder={state === "missing" ? "Not translated yet" : undefined}
          error={lost.length ? `${lost.map(shown).join(", ")} is missing. It stands for an answer.` : undefined}
          onChange={(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(idsIn(event.target.value, content))}
        />
        {state === "old" && <ParleyButton kind="quiet" size="sm" className="w-fit" onClick={() => onChange(text)}>It still fits</ParleyButton>}
      </div>
    </div>
  )
}

export { ParleyTranslateScreen, sayLanguage }
