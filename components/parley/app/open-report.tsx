"use client"

import * as React from "react"
import { useParams } from "next/navigation"

import type { ParleyOpenReport } from "@/components/parley/app/api"
import { useParley } from "@/components/parley/app/store"
import { ParleyClosedScreen } from "@/components/parley/screens/form-screen"
import { ParleyReportPage } from "@/components/parley/screens/report-screen"
import { Spinner } from "@/components/ui/spinner"

/** The page behind the link of a report. It works without an account. */
function OpenReportPage() {
  const slug = decodeURIComponent(String(useParams().slug))
  const { store } = useParley()
  const [found, setFound] = React.useState<ParleyOpenReport | null | "failed">()

  React.useEffect(() => {
    let here = true
    store.api.openReport(slug).then(
      (report) => here && setFound(report),
      () => here && setFound("failed")
    )
    return () => void (here = false)
  }, [slug, store])
  const title = found && found !== "failed" ? found.page.title : ""
  React.useEffect(() => {
    if (!title) return
    const before = document.title
    document.title = title
    return () => void (document.title = before)
  }, [title])

  if (found === undefined)
    return (
      <main className="grid min-h-dvh place-items-center">
        <Spinner className="size-5" label="Loading" />
      </main>
    )
  if (found === "failed") return <ParleyClosedScreen title="The report did not load" text="Check your connection, and open the link again." />
  if (!found) return <ParleyClosedScreen title="There is no report here" text="The link is not complete, or the person who shared it took it back." />
  return <ParleyReportPage {...found} />
}

export { OpenReportPage }
