"use client"

import { followLink, type SaveAnswer } from "@/lib/block-utils"
import { mailQuestions, type FormCard, type FormRecord, type FormSettings, type FormSource } from "@/lib/form-model"
import { sayPlain, type FormAddress } from "@/lib/form-share"
import { ParleyEmbed } from "@/components/parley/blocks/embed"
import { ParleyFormSettings } from "@/components/parley/blocks/form-settings"
import { ParleyInvites } from "@/components/parley/blocks/invites"
import { ParleyLinkCard } from "@/components/parley/blocks/link-card"
import type { ParleyUpload } from "@/components/parley/blocks/pictures"
import { ParleyShareLink } from "@/components/parley/blocks/share-link"
import { ParleySources } from "@/components/parley/blocks/sources"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { ParleyViews } from "@/components/parley/ui/views"
import { cn } from "@/lib/utils"

type ParleyShareView = "link" | "emails" | "site" | "who" | "card"

const VIEWS: { value: ParleyShareView; label: string; title: string; text: string }[] = [
  { value: "link", label: "Link", title: "Send the link", text: "Copy it, print it as a code, or make one for each place." },
  { value: "emails", label: "Emails", title: "Send emails", text: "To people you know, with a link of their own." },
  { value: "site", label: "Your site", title: "Put it on your site", text: "Pick how it shows, and copy the code into your page." },
  { value: "who", label: "Who can answer", title: "Who can answer", text: "Days, a password and one answer from each person." },
  { value: "card", label: "Link picture", title: "How the link looks", text: "What people see where the link is shared." },
]

/** Everything about getting a form to people: its link, emails, your own site, who can answer, and how the link looks. */
function ParleyShareScreen({ form, view, onViewChange, link, openHref, today, addresses, addressesHref, onSlug, onInvite, onSettings, onCard, onUpload, onSources, messagesHref, pageHref, onNavigate, className }: {
  form: FormRecord
  view: ParleyShareView
  onViewChange: (view: ParleyShareView) => void
  /** The whole address people open. */
  link: string
  /** Where "Open it" goes, when that is not the link. */
  openHref?: string
  /** As yyyy-mm-dd. */
  today: string
  /** Web addresses of your own. */
  addresses?: FormAddress[]
  /** Where an address is added. */
  addressesHref?: string
  onSlug: (slug: string) => SaveAnswer
  onInvite: (emails: string[], note: string) => SaveAnswer
  onSettings: (settings: FormSettings) => SaveAnswer
  /** Called with every letter, so save it a moment later. */
  onCard: (card: FormCard) => void
  /** Keeps a picture, and answers its address. */
  onUpload?: ParleyUpload
  onSources: (sources: FormSource[]) => SaveAnswer
  /** Where the emails are written. */
  messagesHref?: string
  /** Where a page around this form is made, for who has no site. */
  pageHref?: string
  onNavigate?: (href: string) => void
  className?: string
}) {
  const content = form.live ?? form.draft
  const { settings } = form
  const shown = VIEWS.find((one) => one.value === view)!
  return (
    <main className={cn("flex min-h-0 min-w-0 flex-1 flex-col", className)}>
      <ParleyViews options={VIEWS} value={view} onValueChange={onViewChange} />
      <div key={view} className="min-h-0 flex-1 overflow-y-auto">
        <div className={cn("mx-auto grid w-full grid-cols-[minmax(0,1fr)] gap-6 px-4 pt-6 pb-14 md:px-8 md:pt-8", view === "card" || view === "site" ? "max-w-[1040px]" : "max-w-[820px]")}>
          <header>
            <h1 className="text-[22px] font-medium tracking-[-0.01em]">{shown.title}</h1>
            <p className="text-[15px] text-ink-2">{shown.text}</p>
          </header>
          {!form.live && (
            <ParleyNotice tone="warn" title="This form is not out yet">
              The link starts to work when you publish it.
            </ParleyNotice>
          )}
          {view === "link" && (
            <>
              <ParleyShareLink
                link={link}
                openHref={openHref}
                slug={form.slug}
                name={form.name}
                hidden={content.hidden}
                locked={!!settings.password}
                addresses={addresses}
                address={settings.address}
                addressesHref={addressesHref}
                onSlug={onSlug}
                onAddress={(address) => onSettings({ ...settings, address })}
                onNavigate={onNavigate}
              />
              <ParleySources sources={form.sources} link={link} onChange={onSources} />
            </>
          )}
          {view === "emails" && <ParleyInvites invites={form.invites} disabled={!form.live} onSend={onInvite} />}
          {view === "site" && pageHref && (
            <p className="text-ink-2">
              No site yet? <a href={pageHref} onClick={(event) => followLink(event, pageHref, onNavigate)} className="rounded-[4px] font-medium text-ink underline underline-offset-4 focus-ring">Make a page around this form</a>
            </p>
          )}
          {view === "site" && (
            <ParleyEmbed
              link={link}
              name={form.name}
              theme={content.theme}
              first={{ title: sayPlain(content.welcome?.title) || sayPlain(content.questions[0]?.title) || form.name, button: content.welcome?.button }}
              records={content.questions.some((one) => one.kind === "voice" || one.kind === "video")}
            />
          )}
          {view === "who" && <ParleyFormSettings settings={settings} answers={form.answers} asksEmail={mailQuestions(content).length > 0} today={today} onChange={onSettings} messagesHref={messagesHref} onNavigate={onNavigate} />}
          {view === "card" && <ParleyLinkCard name={form.name} content={content} link={link} card={settings.card} onUpload={onUpload} onChange={onCard} />}
        </div>
      </div>
    </main>
  )
}

export { ParleyShareScreen, type ParleyShareView }
