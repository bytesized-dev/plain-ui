"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { useAnswer } from "@/lib/block-hooks"
import { findIn, type FormFound } from "@/lib/form-home"
import { askServer, FOUND_ICONS, itemsOf } from "@/components/parley/app/found"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleySearchScreen } from "@/components/parley/screens/search-screen"

function SearchPage() {
  const { data, store } = useParley()
  const router = useRouter()
  /* The words are in the address, so the way back brings them with it. */
  const asked = useSearchParams().get("q") ?? ""
  const [text, setText] = React.useState(asked)
  const [written, setWritten] = React.useState(asked)
  const [seen, setSeen] = React.useState(asked)
  if (asked !== seen) {
    setSeen(asked)
    /* What this page wrote there itself is not news, and someone may be typing on. */
    if (asked !== written) setText(asked)
  }
  const words = text.trim()
  const more = useAnswer<FormFound[]>(data && words.length > 1 ? words : "", () => askServer(store.api, data!, words), "The search did not work.", 200)
  const write = React.useCallback((next: string) => {
    setWritten(next)
    window.history.replaceState(null, "", paths.search(next))
  }, [])
  React.useEffect(() => {
    if (words === written) return
    const timer = setTimeout(() => write(words), 300)
    return () => clearTimeout(timer)
  }, [words, written, write])
  if (!data) return null
  return (
    <ParleySearchScreen
      text={text}
      onText={setText}
      found={[...findIn(itemsOf(data), words), ...(more.data ?? [])]}
      waiting={more.loading}
      failed={!!more.error}
      onRetry={more.retry}
      icons={FOUND_ICONS}
      onNavigate={(href) => {
        if (words !== written) write(words)
        router.push(href)
      }}
    />
  )
}

export { SearchPage }
