"use client"

import { useRouter } from "next/navigation"

import { useKitActions } from "@/components/parley/app/kits"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyKitsScreen } from "@/components/parley/screens/kits-screen"

function KitsPage() {
  const { data } = useParley()
  const router = useRouter()
  const actions = useKitActions()
  if (!data) return null
  const kits = data.kits ?? []
  return (
    <ParleyKitsScreen
      kits={kits}
      first={data.preferences.theme}
      uses={Object.fromEntries(kits.map((kit) => [kit.id, data.forms.filter((form) => form.draft.theme.id === kit.id).length]))}
      hrefOf={paths.kit}
      newHref={paths.kitStart}
      onNavigate={(href) => router.push(href)}
      {...actions}
    />
  )
}

export { KitsPage }
