"use client"

import { followLink } from "@/lib/block-utils"
import { findArticles, type FormArticle } from "@/lib/form-help"
import { CommandIcon } from "@/components/icons/command"
import { MegaphoneIcon } from "@/components/icons/megaphone"
import { MessageIcon } from "@/components/icons/message"
import { ParleyArticles } from "@/components/parley/blocks/articles"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleySearch } from "@/components/parley/ui/field"

/** Answers by topic with a search, what is new, the shortcuts, and a way to ask someone. */
function ParleyHelpScreen({ articles, search, onSearch, hrefOf, newsHref, onShortcuts, onAsk, onNavigate }: { articles: FormArticle[]; /** What they look for. */ search: string; onSearch: (text: string) => void; hrefOf: (id: string) => string; newsHref?: string; onShortcuts?: () => void; /** With what was searched for. */ onAsk?: (about: string) => void; onNavigate?: (href: string) => void }) {
  const text = search.trim()
  const found = findArticles(articles, text)
  const topics = [...new Set(articles.map((one) => one.topic))]
  const list = { hrefOf, onNavigate }
  return (
    <ParleyPage wide title="Help" description="Short answers, and someone to ask." action={onAsk && <ParleyButton kind="outline" onClick={() => onAsk(text)}><MessageIcon />Write to us</ParleyButton>}>
      <div className="grid gap-2">
        <ParleySearch label="Search the help" placeholder="What do you want to do?" value={search} onChange={(event) => onSearch(event.target.value)} className="max-w-[520px]" />
        <p role="status" className="text-[13px] text-ink-2 empty:sr-only">{text && (found.length === 1 ? "One answer" : `${found.length} answers`)}</p>
      </div>
      {text ? (
        found.length ? <ParleyArticles articles={found} {...list} /> : <ParleyEmpty title={`Nothing about "${text}"`} action={onAsk && <ParleyButton onClick={() => onAsk(text)}>Ask us</ParleyButton>}>Try another word, or ask us.</ParleyEmpty>
      ) : (
        <>
          <div className="grid items-start gap-x-6 gap-y-8 lg:grid-cols-2">
            {topics.map((topic) => (
              <section key={topic} aria-label={topic} className="grid grid-cols-[minmax(0,1fr)] gap-3">
                <h2 className="text-[17px] font-medium">{topic}</h2>
                <ParleyArticles articles={articles.filter((one) => one.topic === topic)} {...list} />
              </section>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {newsHref && <ParleyButton asChild kind="outline"><a href={newsHref} onClick={(event) => followLink(event, newsHref, onNavigate)}><MegaphoneIcon />What is new</a></ParleyButton>}
            {onShortcuts && <ParleyButton kind="outline" onClick={onShortcuts}><CommandIcon />Keyboard shortcuts</ParleyButton>}
          </div>
        </>
      )}
    </ParleyPage>
  )
}

export { ParleyHelpScreen }
