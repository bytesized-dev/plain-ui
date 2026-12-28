"use client"

import * as React from "react"
import { useParams, useSearchParams } from "next/navigation"

import { fits, type FormValues } from "@/lib/form-model"
import type { ParleyOpenForm } from "@/components/parley/app/api"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import type { ParleyPlace } from "@/components/parley/blocks/player"
import { inLanguage, languagesOf, pickLanguage } from "@/lib/form-translate"
import { put, sayDay, wordsFor } from "@/lib/form-words"
import { INSIDE, SOURCE } from "@/lib/form-share"
import { ParleyClosedScreen, ParleyFormScreen, ParleyLockedScreen } from "@/components/parley/screens/form-screen"
import { ParleyMark } from "@/components/parley/ui/mark"
import { Spinner } from "@/components/ui/spinner"

/* What someone wrote and did not send, kept in their own browser. */
type Kept = { id: string; startedAt: string; values: FormValues; at: string }
const keyOf = (formId: string) => `parley-answer-${formId}`

function readKept(formId: string): Kept | undefined {
  try {
    return JSON.parse(localStorage.getItem(keyOf(formId)) ?? "null") ?? undefined
  } catch {
    return undefined
  }
}
const keep = (formId: string, kept?: Kept) => {
  try {
    if (kept) localStorage.setItem(keyOf(formId), JSON.stringify(kept))
    else localStorage.removeItem(keyOf(formId))
  } catch {
    /* A browser that keeps nothing still sends the form. */
  }
}
const makeAnswerId = () => `a-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

/* The language someone picked is in the address, so it stays when the page loads again, and a link can ask for one. */
const LANGUAGE = "_lang"
const asks = (lang: string | null) => [lang, ...navigator.languages]

/** The page behind a link. It works without an account. */
function OpenFormPage() {
  const slug = decodeURIComponent(String(useParams().slug))
  const search = useSearchParams()
  const source = search.get(SOURCE)?.slice(0, 60)
  const lang = search.get(LANGUAGE)
  const { store } = useParley()
  const [form, setForm] = React.useState<ParleyOpenForm | null | "failed">()

  /* They gave the password, so the next page takes the place of the one that asked. */
  const [asked, setAsked] = React.useState(false)

  React.useEffect(() => {
    let here = true
    store.api.openForm(slug, { source }).then(
      (found) => here && setForm(found),
      () => here && setForm("failed")
    )
    return () => void (here = false)
  }, [slug, source, store])

  if (form === undefined)
    return (
      <main className="grid min-h-dvh place-items-center">
        <Spinner className="size-5" label="Loading" />
      </main>
    )
  if (form === "failed") return <ParleyClosedScreen title="The form did not load" text="Check your connection, and open the link again." />
  if (!form) return <ParleyClosedScreen focus={asked} title="There is no form here" text="The link is not complete, or the person who made it took the form away." />
  if (form.state === "open") return <Answering key={form.formId} form={form} source={source} />

  const { theme, languages = [form.look.language] } = form.look
  /* A text of your own is in the first language, and so is what is around it. */
  const language = form.state === "closed" ? form.look.language : pickLanguage(languages, asks(lang))
  const words = wordsFor(language, language === form.look.language ? form.look.words : undefined)
  const page = { theme, lang: language, focus: asked, children: <Badge show={form.badge} /> }
  if (form.state === "closed") return <ParleyClosedScreen title={words.shut} text={form.text} {...page} />
  if (form.state === "soon") return <ParleyClosedScreen title={put(words.soon, { n: sayDay(form.opensAt, words) })} text={words.soonText} {...page} />
  if (form.state === "said") return <ParleyClosedScreen title={words.said} text={words.saidText} {...page} />
  return (
    <ParleyLockedScreen
      words={words}
      onOpen={async (password) => {
        const found = await store.api.openForm(slug, { password, source })
        if (found?.state === "locked") return { error: words.passwordWrong }
        setAsked(true)
        setForm(found)
      }}
      {...page}
    />
  )
}

/** Who made the form page, on the free plan. */
const Badge = ({ show }: { show: boolean }) =>
  show && (
    <a href={paths.home} target="_blank" rel="noreferrer" className="inline-flex min-h-8 items-center gap-1.5 rounded-md focus-visible:outline-2 focus-visible:outline-(--focus)">
      Made with <ParleyMark className="text-[14px]" />
    </a>
  )

function Answering({ form, source }: { form: Extract<ParleyOpenForm, { state: "open" }>; /** The link they came by. */ source?: string }) {
  const { store } = useParley()
  const search = useSearchParams()
  const { formId } = form
  const languages = languagesOf(form.content)
  const language = pickLanguage(languages, asks(search.get(LANGUAGE)))
  const content = React.useMemo(() => inLanguage(form.content, language), [form.content, language])
  const [kept] = React.useState(() => {
    const found = readKept(formId)
    if (!found || !content.questions.some((question) => question.id === found.at)) return undefined
    /* The form may have changed since then. What does not fit its question any more is asked again. */
    return { ...found, values: Object.fromEntries(content.questions.filter((question) => fits(question, found.values[question.id])).map((question) => [question.id, found.values[question.id]])) }
  })
  const answer = React.useRef({ id: kept?.id ?? makeAnswerId(), startedAt: kept?.startedAt ?? new Date().toISOString() })
  const hidden = React.useMemo(() => Object.fromEntries(content.hidden.flatMap((name) => (search.has(name) ? [[name, search.get(name)!.slice(0, 200)]] : []))), [content.hidden, search])
  const place: ParleyPlace | undefined = kept && { at: "question", id: kept.at }

  React.useEffect(() => {
    const before = document.title
    document.title = form.name
    return () => void (document.title = before)
  }, [form.name])

  return (
    <ParleyFormScreen
      /* Inside another page, that page comes first. */
      focus={search.has(INSIDE) ? "later" : true}
      content={content}
      languages={languages}
      onLanguage={(next) => {
        const query = new URLSearchParams(window.location.search)
        query.set(LANGUAGE, next)
        window.history.replaceState(null, "", `?${query}`)
      }}
      hidden={hidden}
      defaultValues={kept?.values}
      defaultPlace={place}
      resumed={!!kept}
      onStart={() => {
        answer.current.startedAt = new Date().toISOString()
      }}
      onStep={(values, at) => {
        keep(formId, { ...answer.current, values, at })
        /* It is kept for the owner too. When that fails, the answers are still here. */
        store.api.keepAnswer({ ...answer.current, formId, values, hidden, source, language, lastId: at }).catch(() => {})
      }}
      onFile={(file) => store.api.sendFile(formId, file)}
      onPay={(question, card, key) => {
        /* The id of the answer has to outlive this page: it is how your server knows that they paid already. */
        if (readKept(formId)?.id !== answer.current.id) keep(formId, { ...answer.current, values: {}, at: question.id })
        return store.api.chargeForm({ answerId: answer.current.id, formId, questionId: question.id, price: question.price ?? 0, currency: question.currency ?? "USD", key }, card)
      }}
      onTimes={(question, from, days) => store.api.freeTimes(formId, question.id, from, days)}
      onFinish={async ({ values }) => {
        const said = await store.api.sendAnswer({ ...answer.current, formId, values, hidden, source, language })
        if (said) return typeof said === "string" ? { error: said } : said
        keep(formId)
      }}
      onRestart={() => {
        keep(formId)
        answer.current = { id: makeAnswerId(), startedAt: new Date().toISOString() }
      }}
      brand={<Badge show={form.badge} />}
    />
  )
}

export { OpenFormPage }
