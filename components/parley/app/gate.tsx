"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { FreshStart } from "@/lib/fresh-start"
import { laterApi } from "@/components/parley/app/later-api"
import { paths } from "@/components/parley/app/paths"
import { ParleyProvider, useParley } from "@/components/parley/app/store"
import { ParleyLook } from "@/components/parley/look"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { Spinner } from "@/components/ui/spinner"
import { Toaster } from "@/components/ui/toast"

const sample = () => import("@/components/parley/app/sample-api")
const sampleApi = laterApi(() => sample().then((file) => file.sampleApi))
/* Asked for when the app starts to draw. The first call comes later, on a slow phone by half a second. With your own api in its place nothing of the sample loads. */
function startSample() {
  if (typeof window !== "undefined") sample().catch(() => {})
  return sampleApi
}

/** Around every page of the product: its look, its data and its messages. Give it your own ParleyApi here. */
function ParleyRoot({ children }: { children: React.ReactNode }) {
  return (
    <ParleyProvider api={startSample()}>
      <ParleyLook className="min-h-dvh">
        <React.Suspense>
          <FreshStart home={paths.home} quietInFrame />
        </React.Suspense>
        {children}
        <Toaster position="top-center" />
      </ParleyLook>
    </ParleyProvider>
  )
}

/** While the app finds out who is signed in, and when it can't. */
function ParleyWaiting() {
  const { failed, store } = useParley()
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      {failed ? (
        <ParleyNotice tone="danger" title="The app did not load." action={<ParleyButton type="button" kind="outline" size="sm" onClick={() => store.load()}>Try again</ParleyButton>}>
          Check your connection.
        </ParleyNotice>
      ) : (
        <Spinner className="size-5" label="Loading" />
      )}
    </div>
  )
}

/** Shows the pages behind it to someone who is signed in, and brings everyone else to the right door first. */
function ParleyGate({ around: Around = React.Fragment, children }: { /** Drawn around the pages once there is data. */ around?: React.ComponentType<{ children: React.ReactNode }>; children: React.ReactNode }) {
  const { data } = useParley()
  if (data && data.account.welcomed !== false) return <Around>{children}</Around>
  /* The page is drawn too, so the router can fetch it ahead. Without data it shows nothing. */
  return (
    <>
      <ParleyWaiting />
      <React.Suspense>
        <Door />
      </React.Suspense>
      <div hidden>{children}</div>
    </>
  )
}

/* Sends someone to sign in, and remembers the page they asked for. A new account answers its two questions first. */
function Door() {
  const { ready, failed, data, store } = useParley()
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const newcomer = !!data

  React.useEffect(() => {
    if (!ready || failed) return
    /* The router keeps a page that was left, and runs this again when it comes back. By then they may be in. */
    const now = store.get().data
    if (now && now.account.welcomed !== false) return
    const here = pathname + (search && `?${search}`)
    router.replace(now ? paths.welcome : here === paths.home ? paths.signIn : `${paths.signIn}?next=${encodeURIComponent(here)}`)
  }, [ready, newcomer, failed, pathname, search, router, store])
  return null
}

export { ParleyGate, ParleyRoot, ParleyWaiting }
