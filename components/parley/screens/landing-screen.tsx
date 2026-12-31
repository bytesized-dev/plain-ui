"use client"

import * as React from "react"

import { useKeepFocus } from "@/lib/block-hooks"
import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import { landingChanged, landingIssues, type FormLanding } from "@/lib/form-landing"
import type { FormContent, FormTheme } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { ParleyLandingEditor } from "@/components/parley/blocks/landing-editor"
import { ParleyLandingMenu, ParleyLandingTag, type ParleyLandingActions, type ParleyLandingState } from "@/components/parley/blocks/landing-list"
import { ParleyLandingNumbers } from "@/components/parley/blocks/landing-numbers"
import { ParleyLandingView } from "@/components/parley/blocks/landing-view"
import { ParleyLinkCard } from "@/components/parley/blocks/link-card"
import type { ParleyUpload } from "@/components/parley/blocks/pictures"
import { ParleyShareLink } from "@/components/parley/blocks/share-link"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { ParleySegment } from "@/components/parley/ui/segment"
import { ParleySelect } from "@/components/parley/ui/select"
import { ParleyViews } from "@/components/parley/ui/views"
import { toast } from "@/components/ui/toast"

const VIEWS = [
  { value: "page", label: "Page" },
  { value: "link", label: "Link" },
  { value: "numbers", label: "Numbers" },
] as const
type ParleyLandingScreenView = (typeof VIEWS)[number]["value"]

/** One page: its parts beside the page itself, its link, and how many came. What you change is saved while you write, and people see it once it is published. */
function ParleyLandingScreen({ page, state, view, onView, saving = "saved", forms, look, today, link, openHref, backHref, onNavigate, onChange, onPublish, onSlug, onUpload, ...actions }: ParleyLandingActions & {
  page: FormLanding
  state: ParleyLandingState
  view: ParleyLandingScreenView
  onView: (view: ParleyLandingScreenView) => void
  saving?: "saved" | "saving" | "failed"
  /** The forms it can have. */
  forms: { id: string; name: string; content: FormContent; live?: FormContent; views: number; answers: number }[]
  /** The look of a page without a form. */
  look: FormTheme
  /** As yyyy-mm-dd. */
  today: string
  /** The whole address. It ends with the slug of the page. */
  link: string
  /** Where "Open it" goes, when that is not the link. */
  openHref?: string
  backHref: string
  onNavigate?: (href: string) => void
  /** Leave it out for someone who may only look, and the next two with it. `key` is the same while someone goes on with one field. */
  onChange?: (change: Partial<Pick<FormLanding, "name" | "formId" | "draft" | "card">>, key?: string) => void
  onPublish?: () => SaveAnswer
  onSlug?: (slug: string) => SaveAnswer
  /** Keeps a picture, and answers its address. */
  onUpload?: ParleyUpload
}) {
  const [open, setOpen] = React.useState<string>()
  const [size, setSize] = React.useState<"laptop" | "phone">("laptop")
  /* On a phone there is room for one of the two. */
  const [side, setSide] = React.useState<"edit" | "see">("edit")
  const [asked, setAsked] = React.useState<{ id: string }>()
  const [pending, setPending] = React.useState(false)
  const root = React.useRef<HTMLElement>(null)
  const preview = React.useRef<HTMLDivElement>(null)
  useKeepFocus(root)
  const { draft } = page
  const form = forms.find((one) => one.id === page.formId)
  const theme = (form?.live ?? form?.content)?.theme ?? look
  const issues = landingIssues(draft, form)
  const changed = landingChanged(page)
  const top = draft.sections.find((one) => one.kind === "top")
  /* What the link shows when someone wrote nothing for it. */
  const shown: FormContent | undefined = form && { ...form.content, welcome: { title: top?.title || page.name, text: top?.text, button: "" }, theme: { ...theme, picture: top?.picture ?? theme.picture } }
  const about = issues.filter((one) => one.about === "form")

  React.useEffect(() => {
    if (!open) return
    const box = preview.current
    const part = box?.querySelector<HTMLElement>(`[data-section="${open}"]`)
    if (box && part) box.scrollTo({ top: part.offsetTop - 24, behavior: "smooth" })
  }, [open])

  React.useEffect(() => {
    if (asked) root.current?.querySelector<HTMLElement>(`[data-part="${asked.id}"]`)?.focus()
  }, [asked])

  async function publish() {
    if (pending || !onPublish) return
    if (issues.length) {
      onView("page")
      setSide("edit")
      if (issues[0].about !== "form") setOpen(issues[0].about)
      return void toast.error(issues.length === 1 ? issues[0].text : `${issues[0].text} There is more to put right.`)
    }
    setPending(true)
    const done = await attempt(onPublish, "It was not published. Try again.")
    setPending(false)
    if (!done.ok) toast.error(done.message)
    else toast.success(page.live ? "People see your changes" : "Your page is public")
  }
  const nothing = !!page.live && !changed

  return (
    <main ref={root} className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-3 py-2.5 lg:px-5">
        <ParleyIconButton label="All pages" asChild>
          <a href={backHref} onClick={(event) => followLink(event, backHref, onNavigate)}><ArrowLeftIcon /></a>
        </ParleyIconButton>
        <div className="min-w-0 flex-1 leading-tight">
          <h1 className="truncate text-[16px] font-medium">{page.name}</h1>
          <p role="status" className={cn("text-[12.5px] text-ink-2", saving === "failed" && "text-danger-ink")}>{!onChange ? "You can look at this page" : saving === "failed" ? "Not saved. It tries again with your next change." : saving === "saving" ? "Saving" : changed ? "Saved, not published yet" : "Saved"}</p>
        </div>
        <span className="max-sm:hidden"><ParleyLandingTag state={state} /></span>
        {onPublish && <ParleyButton pending={pending} aria-disabled={nothing || undefined} onClick={() => !nothing && void publish()}>{nothing ? "Published" : page.live ? "Publish changes" : "Publish"}</ParleyButton>}
        {onChange && <ParleyLandingMenu page={{ id: page.id, name: page.name, openHref: page.live && openHref }} {...actions} />}
      </header>
      <ParleyViews options={[...VIEWS]} value={view} onValueChange={onView} />
      {view === "page" ? (
        <div className={cn("grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] max-lg:grid-rows-[auto_minmax(0,1fr)]", onChange && "lg:grid-cols-[360px_minmax(0,1fr)]")}>
          {onChange && <ParleySegment label="Show" className="mx-3 mt-3 w-fit lg:hidden" options={[{ value: "edit", label: "Parts" }, { value: "see", label: "The page" }]} value={side} onValueChange={setSide} />}
          {onChange && (
            <div role="group" aria-label="What is on the page" className={cn("min-h-0 overflow-y-auto border-line p-3 pb-12 lg:border-e lg:p-4", side === "see" && "max-lg:hidden")}>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
                {about.length > 0 && <ParleyNotice tone="warn">{about.map((one) => one.text).join(" ")}</ParleyNotice>}
                <ParleySelect show label="The form on it" placeholder="Pick one" options={forms.map((one) => ({ value: one.id, label: one.name }))} value={form ? page.formId : ""} onValueChange={(formId) => onChange({ formId })} />
                <ParleyLandingEditor onUpload={onUpload} content={draft} open={open} onOpen={setOpen} issues={issues} onChange={(next, key) => onChange({ draft: next }, key)} />
                {changed && page.live && <ParleyButton kind="quiet" size="sm" className="w-fit" onClick={() => {
                  const { formId, ...draft } = structuredClone(page.live!)
                  onChange({ draft, formId })
                }}>Go back to what people see</ParleyButton>}
              </div>
            </div>
          )}
          <div className={cn("flex min-h-0 flex-col gap-3 bg-canvas p-3 lg:p-5", onChange && side === "edit" && "max-lg:hidden")}>
            <ParleySegment label="Look at it on" className="mx-auto w-fit max-sm:hidden" options={[{ value: "laptop", label: "Laptop" }, { value: "phone", label: "Phone" }]} value={size} onValueChange={setSize} />
            <div ref={preview} className={cn("relative mx-auto min-h-0 w-full flex-1 overflow-y-auto rounded-(--card-radius) border border-line", size === "phone" ? "sm:max-w-[390px]" : "max-w-[1080px]")}>
              <ParleyLandingView
                main={false}
                content={draft}
                theme={theme}
                form={<ParleyLandingFormPeek content={form?.live ?? form?.content} />}
                selected={open}
                {...(onChange && {
                  onSelect: (id: string) => {
                    setOpen(id)
                    setSide("edit")
                    /* On a narrow window the press was on a side that is hidden now. */
                    setAsked({ id })
                  },
                })}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto grid w-full max-w-[1040px] grid-cols-[minmax(0,1fr)] gap-8 px-4 pt-6 pb-14 md:px-8">
            {view === "numbers" ? (
              <ParleyLandingNumbers days={page.days} today={today} link={forms.find((one) => one.id === (page.live ?? page).formId)} />
            ) : (
              <>
                {!page.live && <ParleyNotice tone="info" title="Nobody can open it yet">Publish the page, then send out its link.</ParleyNotice>}
                <ParleyShareLink link={link} slug={page.slug} name={page.name} openHref={openHref} onSlug={onSlug} />
                {shown && onChange && (
                  <section aria-label="What the link shows" className="grid gap-5">
                    <h2 className="text-[17px] font-medium">What the link shows</h2>
                    <ParleyLinkCard onUpload={onUpload} name={page.name} content={shown} link={link} card={page.card} onChange={(card) => onChange({ card }, "card")} />
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </main>
  )
}

/** The place of the form while the page is edited: its first words, so nothing is counted. */
function ParleyLandingFormPeek({ content }: { content?: FormContent }) {
  const title = content?.welcome?.title || content?.questions[0]?.title
  return (
    <div className="grid min-h-60 place-content-center gap-3 bg-fill p-6 text-center">
      <p className="text-[20px] font-medium text-balance">{title?.replace(/\{\{[^{}]*\}\}/g, "") || "The form comes here"}</p>
      {content && <p className="text-[14px] text-ink-2">{content.questions.length === 1 ? "One question" : `${content.questions.length} questions`}. It works on the public page.</p>}
    </div>
  )
}

export { ParleyLandingFormPeek, ParleyLandingScreen, type ParleyLandingScreenView }
