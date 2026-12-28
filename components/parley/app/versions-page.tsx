"use client"

import * as React from "react"

import { useForm } from "@/components/parley/app/editor"
import { useParley } from "@/components/parley/app/store"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyVersionsScreen } from "@/components/parley/screens/versions-screen"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

function VersionsPage() {
  const { versions: all, store } = useParley()
  const { form } = useForm()
  const versions = all[form.id]
  React.useEffect(() => store.show("versions", form.id), [form.id, store])

  if (versions === "failed")
    return (
      <ParleyPage title="Versions">
        <ParleyEmpty title="The versions did not load" action={<ParleyButton onClick={() => void store.loadVersions(form.id)}>Try again</ParleyButton>}>
          Check your connection. Nothing is lost.
        </ParleyEmpty>
      </ParleyPage>
    )
  if (!versions) return <main className="grid flex-1 place-items-center"><Spinner className="size-5" label="Loading the versions" /></main>
  return (
    <main className="flex min-h-0 flex-1">
      <ParleyVersionsScreen
        versions={versions}
        draft={form.draft}
        live={form.live}
        onRestore={(version) => {
          store.changeDraft(form.id, structuredClone(version.content))
          toast.success("It is back. Publish it when you are ready.", { action: { label: "Undo", onClick: () => void store.travel(form.id, "undo") } })
        }}
        onNote={(id, note) => store.nameVersion(form.id, id, note)}
      />
    </main>
  )
}

export { VersionsPage }
