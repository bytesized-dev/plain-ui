"use client"

import * as React from "react"
import { useParams, useSearchParams } from "next/navigation"

import { INSIDE, linkFrom, SOURCE } from "@/lib/form-share"
import type { ParleyOpenLanding } from "@/components/parley/app/api"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyClosedScreen } from "@/components/parley/screens/form-screen"
import { ParleyOpenLandingScreen } from "@/components/parley/screens/open-landing-screen"
import { ParleyMark } from "@/components/parley/ui/mark"
import { Spinner } from "@/components/ui/spinner"

/** The page behind the link of a page. It works without an account. */
function OpenLandingPage() {
  const slug = decodeURIComponent(String(useParams().slug))
  const search = useSearchParams()
  const { store } = useParley()
  const [page, setPage] = React.useState<ParleyOpenLanding | null | "failed">()
  /* What the link carries goes on to the form, such as a value it keeps with the answer. */
  const rest = new URLSearchParams(search)
  rest.delete(SOURCE)
  rest.set(INSIDE, "page")
  const more = rest.toString()

  React.useEffect(() => {
    let here = true
    store.api.openLanding(slug).then(
      (found) => here && setPage(found),
      () => here && setPage("failed")
    )
    return () => void (here = false)
  }, [slug, store])
  const name = page && page !== "failed" ? page.title : undefined
  React.useEffect(() => {
    if (!name) return
    const before = document.title
    document.title = name
    return () => void (document.title = before)
  }, [name])

  if (page === undefined)
    return (
      <main className="grid min-h-dvh place-items-center">
        <Spinner className="size-5" label="Loading" />
      </main>
    )
  if (page === "failed") return <ParleyClosedScreen title="The page did not load" text="Check your connection, and open the link again." />
  if (!page) return <ParleyClosedScreen title="There is no page here" text="The link is not complete, or the person who made it took the page away." />
  return (
    <ParleyOpenLandingScreen
      content={page.content}
      theme={page.theme}
      form={{ name: page.form.name, href: linkFrom(`${paths.open(page.form.slug)}?${more}`, page.source) }}
      badge={
        page.badge && (
          <a href={paths.home} target="_blank" rel="noreferrer" className="inline-flex min-h-8 items-center gap-1.5 rounded-md focus-visible:outline-2 focus-visible:outline-(--focus)">
            Made with <ParleyMark className="text-[14px]" />
          </a>
        )
      }
    />
  )
}

export { OpenLandingPage }
