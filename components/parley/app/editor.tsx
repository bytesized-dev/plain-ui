"use client"

import * as React from "react"
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { localDay, newId } from "@/lib/block-utils"
import { reportOf } from "@/lib/form-answers"
import { mayOf } from "@/lib/form-team"
import { addressOf, isChanged, issuesIn, nameIn, stateOf, type FormRecord } from "@/lib/form-model"
import { APPS } from "@/components/parley/app/options"
import { countOpen } from "@/lib/form-review"
import { inEvery } from "@/lib/form-translate"
import { later } from "@/lib/later"
import { LostPage } from "@/components/parley/app/lost-page"
import { paths, siteOf, type EditorTab } from "@/components/parley/app/paths"
import { reportOfForm, reportSlug, useParley } from "@/components/parley/app/store"
import { ParleyFormConnections } from "@/components/parley/blocks/connections"
import { ParleyFormBar } from "@/components/parley/blocks/form-bar"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyAnswersScreen, type ParleyAnswersView } from "@/components/parley/screens/answers-screen"
import { ParleyBuilderScreen } from "@/components/parley/screens/builder-screen"
import type { ParleyMessagesView } from "@/components/parley/screens/messages-screen"
import type { ParleyLogicView } from "@/components/parley/screens/logic-screen"
import { ParleyPreviewScreen } from "@/components/parley/screens/preview-screen"
import { ParleyReportScreen } from "@/components/parley/screens/report-screen"
import type { ParleyShareView } from "@/components/parley/screens/share-screen"
import { AccessibilityIcon } from "@/components/icons/accessibility"
import { GlobeIcon } from "@/components/icons/globe"
import { HistoryIcon } from "@/components/icons/history"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

const FormContext = React.createContext<{ form: FormRecord; selected: string; select: (id: string) => void } | null>(null)
/** The form that is open. */
const useForm = () => React.useContext(FormContext)!

const TABS: { id: EditorTab; label: string }[] = [
  { id: "build", label: "Questions" },
  { id: "logic", label: "Logic" },
  { id: "look", label: "Look" },
  { id: "messages", label: "Messages" },
  { id: "share", label: "Share" },
  { id: "connect", label: "Connect" },
  { id: "answers", label: "Answers" },
]

const TOOLS: { id: EditorTab; label: string; icon: React.ReactNode }[] = [
  { id: "translate", label: "Languages", icon: <GlobeIcon /> },
  { id: "versions", label: "Versions", icon: <HistoryIcon /> },
  { id: "check", label: "Check for everyone", icon: <AccessibilityIcon /> },
]

/** The form in the address, with its bar, around each of its pages. */
function FormFrame({ children }: { children: React.ReactNode }) {
  const { data, saving, store } = useParley()
  const id = decodeURIComponent(String(useParams().id))
  const pathname = usePathname()
  const router = useRouter()
  const search = useSearchParams()
  const asked = search.get("question") ?? ""
  const [selected, select] = React.useState(asked)
  /* The search can ask for another question of the form that is open already. */
  const [seen, setSeen] = React.useState(asked)
  if (asked !== seen) {
    setSeen(asked)
    if (asked) select(asked)
  }
  const form = data?.forms.find((one) => one.id === id)
  const last = pathname.split("/").at(-1) ?? "build"
  /* The report belongs to the answers. */
  const tab = (last === "report" ? "answers" : last) as EditorTab | "preview"
  const edits = !!data && !!form && mayOf(data.members, data.account.id).in(data.spaces.find((one) => one.id === form.spaceId)) === "edit"
  const drafting = !edits ? false : tab === "build" || tab === "logic" || tab === "look" || TOOLS.some((one) => one.id === tab) || (tab === "messages" && search.get("view") === "words")

  /* Undo works on the form, also from inside a field. A dialog keeps its own. */
  React.useEffect(() => {
    if (!drafting) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "z" || !(event.metaKey || event.ctrlKey) || event.altKey) return
      if (event.target instanceof Element && event.target.closest("[role=dialog], [data-own-undo]")) return
      event.preventDefault()
      store.travel(id, event.shiftKey ? "redo" : "undo")
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [drafting, id, store])

  if (!data) return null
  if (!form) return <NoForm />
  const go = (href: string) => router.push(href)
  if (tab === "preview") return <FormContext value={{ form, selected, select }}>{children}</FormContext>
  const { undo, redo } = store.canUndo(id)
  const state = stateOf(form, localDay())
  return (
    <FormContext value={{ form, selected, select }}>
      <div className="flex h-dvh flex-col overflow-hidden">
        <ParleyFormBar
          name={form.name}
          onRename={edits ? (name) => store.changeForm(id, { name }) : undefined}
          state={state}
          changed={isChanged(form)}
          saving={saving[id]}
          tabs={TABS.filter((one) => edits || one.id === "answers").map((one) => ({ ...one, href: paths.form(id, one.id), count: one.id === "answers" && form.answers ? form.answers : undefined }))}
          tab={tab}
          tools={(edits ? TOOLS : []).map((one) => ({ ...one, href: paths.form(id, one.id) }))}
          backHref={paths.home}
          previewHref={paths.preview(id)}
          onNavigate={go}
          onUndo={drafting ? (undo ? () => void store.travel(id, "undo") : null) : undefined}
          onRedo={drafting ? (redo ? () => void store.travel(id, "redo") : null) : undefined}
          issues={edits ? issuesIn(form.draft) : []}
          onIssue={(which) => {
            if (which) select(which)
            if (tab !== "build") go(paths.form(id))
          }}
          onPublish={!edits ? undefined : async () => {
            const first = !form.live
            const answer = await store.publish(id)
            if (problemIn(answer)) return answer
            if (first) go(paths.form(id, "share"))
            toast.success(first ? "Your form is open. Now send it to someone." : "Everyone sees your changes now")
          }}
        />
        {edits || tab === "answers" ? (
          children
        ) : (
          <ParleyPage title={form.name}>
            <ParleyEmpty title="You can only look at this form" action={<><ParleyButton onClick={() => go(paths.form(id, "answers"))}>See the answers</ParleyButton><ParleyButton kind="outline" onClick={() => go(paths.preview(id))}>Try the form</ParleyButton></>}>
              Ask an admin if you want to work on it.
            </ParleyEmpty>
          </ParleyPage>
        )}
      </div>
    </FormContext>
  )
}

/** Deleted, or in a space they can't see. */
const NoForm = () => <div className="flex min-h-dvh"><LostPage kind="closed" /></div>

const Comments = later(() => import("@/components/parley/blocks/comments").then((loaded) => loaded.ParleyComments), () => <Spinner className="size-5" label="Loading the comments" />)

function BuildPage() {
  const { data, comments, store } = useParley()
  const { form, selected, select } = useForm()
  const router = useRouter()
  const { draft } = form
  const said = comments[form.id]
  const parts = [...(draft.welcome ? ["welcome"] : []), ...draft.questions.map((one) => one.id), ...draft.endings.map((one) => one.id)]
  /* What the builder opens when nothing was picked. */
  const about = parts.includes(selected) ? selected : (draft.questions[0]?.id ?? "")
  React.useEffect(() => store.show("comments", form.id), [form.id, store])

  return (
    <main className="flex min-h-0 flex-1">
      <ParleyBuilderScreen
        onUpload={store.api.sendPicture}
        notes={Array.isArray(said) ? countOpen(said) : undefined}
        comments={
          said === "failed" ? (
            <div className="grid justify-items-start gap-3">
              <p>The comments did not load.</p>
              <ParleyButton kind="outline" onClick={() => void store.loadComments(form.id)}>Try again</ParleyButton>
            </div>
          ) : !said ? (
            <Spinner className="size-5" label="Loading the comments" />
          ) : !about ? (
            <p className="text-ink-2">Add a question, and people can say something about it.</p>
          ) : (
            <Comments
              comments={said}
              about={about}
              you={data?.account.id ?? ""}
              nameOf={(id) => {
                if (id === "welcome") return draft.welcome ? "Welcome" : undefined
                const at = draft.questions.findIndex((one) => one.id === id)
                if (at >= 0) return `${at + 1}. ${nameIn(draft.questions[at].title, draft) || "A question without words"}`
                const ending = draft.endings.find((one) => one.id === id)
                return ending && (nameIn(ending.title, draft) || "Ending")
              }}
              onSelect={select}
              onSay={(on, text) => store.addComment(form.id, on, text)}
              onReply={(id, text) => store.replyComment(form.id, id, text)}
              onDone={(id, done) => store.closeComment(form.id, id, done)}
              onDelete={(id) => store.deleteComment(form.id, id)}
            />
          )
        }
        content={draft}
        selected={selected}
        onSelect={select}
        onEdit={(content, key) => store.changeDraft(form.id, content, key)}
        onUndo={() => void store.travel(form.id, "undo")}
        onMap={() => router.push(paths.logic(form.id))}
      />
    </main>
  )
}

const LogicScreen = later(() => import("@/components/parley/screens/logic-screen").then((loaded) => loaded.ParleyLogicScreen), () => <Spinner className="m-auto size-5" label="Loading the logic" />)

function LogicPage() {
  const { store } = useParley()
  const { form, selected, select } = useForm()
  const router = useRouter()
  const search = useSearchParams()
  const view = (["quiz", "variables", "link"].includes(search.get("view") ?? "") ? search.get("view") : "map") as ParleyLogicView
  return (
    <main className="flex min-h-0 flex-1">
      <LogicScreen content={form.draft} link={siteOf(window.location) + paths.open(form.slug)} view={view} onViewChange={(next) => router.replace(paths.logic(form.id, next), { scroll: false })} selected={selected} onSelect={select} onEdit={(content, key) => store.changeDraft(form.id, content, key)} onQuestions={() => router.push(paths.form(form.id))} />
    </main>
  )
}

const MessagesScreen = later(() => import("@/components/parley/screens/messages-screen").then((loaded) => loaded.ParleyMessagesScreen), () => <Spinner className="m-auto size-5" label="Loading the messages" />)

function MessagesPage() {
  const { data, answers, mails, store } = useParley()
  const { form } = useForm()
  const router = useRouter()
  const search = useSearchParams()
  const view = (["news", "words", "sent"].includes(search.get("view") ?? "") ? search.get("view") : "thanks") as ParleyMessagesView
  const known = answers[form.id]
  const content = form.live ?? form.draft
  /* One with an address, so the email can show who gets it. */
  const answer = React.useMemo(() => (Array.isArray(known) ? known.find((one) => one.finishedAt && !one.spam && addressOf(content, one.values)) : undefined), [known, content])

  React.useEffect(() => store.show("answers", form.id), [form.id, store])
  React.useEffect(() => (view === "sent" ? store.show("mails", form.id) : undefined), [form.id, store, view])

  if (!data) return null
  return (
    <main className="flex min-h-0 flex-1">
      <MessagesScreen
        name={form.name}
        by={data.preferences.organization}
        owner={data.preferences.replyTo || data.account.email}
        content={form.draft}
        live={form.live}
        settings={form.settings}
        answer={answer}
        view={view}
        onViewChange={(next) => router.replace(paths.messages(form.id, next), { scroll: false })}
        onEdit={(content, key) => store.changeDraft(form.id, content, key)}
        onSettings={(change) => store.typeSettings(form.id, change)}
        onTest={(kind, to) => store.sendTestMail(form.id, kind, to)}
        mails={mails[form.id]}
        onLoadMails={() => void store.loadMails(form.id)}
        onAgain={(id) => store.sendMailAgain(form.id, id)}
      />
    </main>
  )
}

function PreviewPage() {
  const { form } = useForm()
  const router = useRouter()
  return <ParleyPreviewScreen content={form.draft} backHref={paths.form(form.id)} onNavigate={(href) => router.push(href)} />
}

function ConnectPage() {
  const { data, store } = useParley()
  const { form } = useForm()
  return (
    <ParleyPage title="Send answers further" description="Each answer goes to these places as soon as it comes in.">
      <ParleyFormConnections
        connections={form.connections}
        apps={APPS.map((app) => ({ ...app, account: data?.connections[app.id] }))}
        onChange={(connections) => store.changeForm(form.id, { connections })}
        onJoin={(app) => store.connect(app)}
        onTest={(connection, delivery) => store.testConnection(form.id, connection, delivery)}
      />
    </ParleyPage>
  )
}

const ShareScreen = later(() => import("@/components/parley/screens/share-screen").then((loaded) => loaded.ParleyShareScreen), () => <Spinner className="m-auto size-5" label="Loading the ways to share" />)

function SharePage() {
  const { data, store } = useParley()
  const { form } = useForm()
  const router = useRouter()
  const search = useSearchParams()
  const view = (["emails", "site", "who", "card"].includes(search.get("view") ?? "") ? search.get("view") : "link") as ParleyShareView
  const here = siteOf(window.location) + paths.open(form.slug)
  const own = data?.addresses?.find((one) => one.ready && one.id === form.settings.address)
  return (
    <ShareScreen
      form={form}
      onUpload={store.api.sendPicture}
      view={view}
      onViewChange={(next) => router.replace(paths.share(form.id, next), { scroll: false })}
      link={own ? `https://${own.host}/${form.slug}` : here}
      openHref={here}
      today={localDay()}
      addresses={data?.addresses}
      addressesHref={paths.settings("addresses")}
      onSlug={(slug) => store.setSlug(form.id, slug)}
      onInvite={(emails, note) => store.sendInvites(form.id, emails, note)}
      onSettings={(settings) => store.changeForm(form.id, { settings })}
      onCard={(card) => store.typeSettings(form.id, { card })}
      onSources={(sources) => store.changeForm(form.id, { sources })}
      messagesHref={paths.messages(form.id)}
      pageHref={paths.landingStart(form.id)}
      onNavigate={(href) => router.push(href)}
    />
  )
}

function AnswersPage() {
  const { answers: loaded, store } = useParley()
  const { form } = useForm()
  const router = useRouter()
  const search = useSearchParams()
  const answers = loaded[form.id]
  const content = React.useMemo(() => inEvery(form.live ?? form.draft), [form.live, form.draft])
  const view = (["compare", "time", "topics", "stops", "quiz", "table", "spam"].includes(search.get("view") ?? "") ? search.get("view") : "summary") as ParleyAnswersView

  React.useEffect(() => store.show("answers", form.id), [form.id, store])

  /* The view and the answer are in the address, so a link opens the same thing and Back closes it. */
  function go(next: Record<string, string>, replace = false) {
    const query = new URLSearchParams(window.location.search)
    for (const [name, value] of Object.entries(next)) if (value) query.set(name, value); else query.delete(name)
    const href = `${paths.form(form.id, "answers")}${query.size ? `?${query}` : ""}`
    if (replace) router.replace(href, { scroll: false })
    else router.push(href, { scroll: false })
  }

  if (!Array.isArray(answers)) return <NoAnswersYet failed={answers === "failed"} />
  return (
    <ParleyAnswersScreen
      name={form.name}
      content={content}
      answers={answers}
      sources={form.sources}
      views={form.views}
      view={view}
      onViewChange={(next) => go({ view: next === "summary" ? "" : next }, true)}
      open={search.get("answer") ?? ""}
      onOpenChange={(id) => go({ answer: id }, !id || search.has("answer"))}
      onChange={(ids, change) => store.changeAnswers(form.id, ids, change)}
      onTag={async (ids, tag) => {
        /* Each keeps the tags it has, so answers with the same tags are saved together. */
        const picked = new Set(ids)
        const groups = new Map<string, { ids: string[]; tags: string[] }>()
        for (const answer of answers.filter((one) => picked.has(one.id) && !one.tags?.includes(tag))) {
          const tags = [...(answer.tags ?? []), tag]
          const group = groups.get(tags.join("\n")) ?? { ids: [], tags }
          group.ids.push(answer.id)
          groups.set(tags.join("\n"), group)
        }
        for (const group of groups.values()) {
          const missed = await store.changeAnswers(form.id, group.ids, { tags: group.tags })
          if (missed) return missed
        }
      }}
      onDelete={(ids) => store.deleteAnswers(form.id, ids)}
      saved={form.saved}
      onSaveView={(view) => {
        const saved = form.saved ?? []
        return store.changeResults(form.id, { saved: view.id ? saved.map((one) => (one.id === view.id ? { ...one, ...view, id: one.id } : one)) : [...saved, { ...view, id: newId("view") }] })
      }}
      onDeleteView={(id) => store.changeResults(form.id, { saved: form.saved?.filter((one) => one.id !== id) })}
      columns={form.columns}
      onColumns={(columns) => store.changeResults(form.id, { columns })}
      onFindTopics={(question) => store.api.findTopics(form.id, question)}
      reportHref={paths.report(form.id)}
      onNavigate={(href) => router.push(href)}
      empty={<ParleyButton onClick={() => router.push(paths.form(form.id, "share"))}>Send it to people</ParleyButton>}
    />
  )
}

/** While the answers load, and when they don't. */
function NoAnswersYet({ failed }: { failed: boolean }) {
  const { store } = useParley()
  const { form } = useForm()
  if (!failed) return <main className="grid flex-1 place-items-center"><Spinner className="size-5" label="Loading the answers" /></main>
  return (
    <ParleyPage title="Answers">
      <ParleyEmpty title="The answers did not load" action={<ParleyButton onClick={() => void store.loadAnswers(form.id)}>Try again</ParleyButton>}>
        Check your connection. Nothing is lost.
      </ParleyEmpty>
    </ParleyPage>
  )
}

function ReportPage() {
  const { data, answers: loaded, store } = useParley()
  const { form } = useForm()
  const router = useRouter()
  const answers = loaded[form.id]
  /* Made once, so its link stays the same until the first change saves it. */
  const [first] = React.useState(() => reportOfForm(form))
  const report = form.report ?? first
  const shown = React.useDeferredValue(report)
  const content = form.live ?? form.draft
  const page = React.useMemo(() => (Array.isArray(answers) ? reportOf(content, answers, shown) : undefined), [content, answers, shown])

  React.useEffect(() => store.show("answers", form.id), [form.id, store])

  if (!page) return <NoAnswersYet failed={answers === "failed"} />
  return (
    <ParleyReportScreen
      report={report}
      page={page}
      content={content}
      by={data?.preferences.organization}
      link={siteOf(window.location) + paths.openReport(report.slug)}
      backHref={paths.form(form.id, "answers")}
      onNavigate={(href) => router.push(href)}
      onChange={(change) => store.changeReport(form.id, { ...first, ...form.report, ...change })}
      onNewLink={() => store.changeResults(form.id, { report: { ...report, slug: reportSlug() } })}
    />
  )
}

export { AnswersPage, BuildPage, ConnectPage, FormFrame, LogicPage, MessagesPage, PreviewPage, ReportPage, SharePage, useForm }
