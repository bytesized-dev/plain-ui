"use client"

import { APPS } from "@/components/parley/app/options"
import { useParley } from "@/components/parley/app/store"
import { ParleyApps } from "@/components/parley/blocks/connections"
import { ParleyPage } from "@/components/parley/blocks/page"

function ConnectionsPage() {
  const { data, store } = useParley()
  if (!data) return null
  const uses = Object.fromEntries(APPS.map((app) => [app.id, data.forms.filter((form) => form.connections.some((one) => one.app === app.id)).map((form) => form.name)]))
  return (
    <ParleyPage title="Connections" description="Send answers to the tools you work with. Join an app here once, then pick it in a form.">
      <ParleyApps apps={APPS.map((app) => ({ ...app, account: data.connections[app.id] }))} uses={uses} onConnect={(id) => store.connect(id)} onDisconnect={(id) => store.disconnect(id)} />
    </ParleyPage>
  )
}

export { ConnectionsPage }
