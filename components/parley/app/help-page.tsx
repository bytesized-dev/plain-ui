"use client"

import * as React from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"

import { attempt, localDay } from "@/lib/block-utils"
import { newsSince } from "@/lib/form-help"
import { later } from "@/lib/later"
import { ARTICLES } from "@/components/parley/app/help-text"
import { LostPage } from "@/components/parley/app/lost-page"
import { NEWS } from "@/components/parley/app/news-text"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyAskHelp } from "@/components/parley/blocks/ask-help"
import { ParleyArticleScreen } from "@/components/parley/screens/article-screen"
import { ParleyHelpScreen } from "@/components/parley/screens/help-screen"
import { ParleyNewsScreen } from "@/components/parley/screens/news-screen"

const ShortcutsWindow = later(() => import("@/components/parley/app/shortcuts-window"))

function HelpPage() {
  const { data, store } = useParley()
  const router = useRouter()
  const asked = useSearchParams().get("q") ?? ""
  const [search, setSearch] = React.useState(asked)
  const [seen, setSeen] = React.useState(asked)
  const [written, setWritten] = React.useState(asked)
  if (asked !== seen) {
    setSeen(asked)
    /* A link leads here with another search, or with none. What this page wrote there itself is not news. */
    if (asked !== written) setSearch(asked)
  }
  const words = search.trim()
  /* In the address, so Back from an article finds the same list. */
  const write = React.useCallback((next: string) => {
    setWritten(next)
    window.history.replaceState(null, "", paths.help(next))
  }, [])
  React.useEffect(() => {
    if (words === written) return
    const timer = setTimeout(() => write(words), 300)
    return () => clearTimeout(timer)
  }, [words, written, write])
  const [asking, setAsking] = React.useState<{ about: string; open: boolean }>()
  const [keys, setKeys] = React.useState<boolean>()
  if (!data) return null
  return (
    /* Written at once when they leave the field, so a link to this page finds another address and starts over. */
    <div className="contents" onBlur={() => words !== written && write(words)}>
      <ParleyHelpScreen
        articles={ARTICLES}
        search={search}
        onSearch={setSearch}
        hrefOf={paths.article}
        newsHref={paths.news}
        onShortcuts={() => setKeys(true)}
        onAsk={(about) => setAsking({ about, open: true })}
        onNavigate={(href) => {
          if (words !== written) write(words)
          router.push(href)
        }}
      />
      {asking && <ParleyAskHelp open={asking.open} onOpenChange={(open) => setAsking({ ...asking, open })} about={asking.about} replyTo={data.account.email} onSend={(question) => store.api.askHelp(question)} />}
      {keys !== undefined && <ShortcutsWindow open={keys} onOpenChange={setKeys} />}
    </div>
  )
}

function ArticlePage() {
  const id = decodeURIComponent(String(useParams().id))
  const { data, store } = useParley()
  const router = useRouter()
  const [asking, setAsking] = React.useState(false)
  const article = ARTICLES.find((one) => one.id === id)
  if (!data) return null
  if (!article) return <LostPage />
  return (
    <>
      <ParleyArticleScreen
        article={article}
        next={ARTICLES.filter((one) => article.next?.includes(one.id))}
        backHref={paths.help()}
        hrefOf={paths.article}
        onNavigate={(href) => router.push(href)}
        onRate={(helped) => store.api.rateArticle(id, helped)}
        onAsk={() => setAsking(true)}
      />
      <ParleyAskHelp open={asking} onOpenChange={setAsking} about={article.title} replyTo={data.account.email} onSend={(question) => store.api.askHelp(question)} />
    </>
  )
}

/* Who is here comes first: before that, nobody has seen anything. */
function NewsPage() {
  const { data } = useParley()
  return data && <News seen={data.account.seenNews} />
}

function News({ seen }: { seen?: string }) {
  const { store } = useParley()
  const router = useRouter()
  /* What was new when the page opened stays marked while they read. */
  const [fresh, setFresh] = React.useState(() => newsSince(NEWS, seen).map((one) => one.id))
  React.useEffect(() => {
    /* When it does not work, they are still marked next time. */
    if (fresh.length) void attempt(() => store.saveAccount({ seenNews: localDay() }), "")
  }, [fresh, store])
  /* The router keeps a page that they leave, so next time it starts from what was seen by then. */
  React.useEffect(() => () => setFresh(newsSince(NEWS, store.get().data?.account.seenNews).map((one) => one.id)), [store])
  return <ParleyNewsScreen news={NEWS} fresh={seen === undefined && fresh.length === NEWS.length ? [] : fresh} onNavigate={(href) => router.push(href)} />
}

export { ArticlePage, HelpPage, NewsPage }
