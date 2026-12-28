"use client"

import { useRouter } from "next/navigation"

import { formsToEdit, landingItem, useLandingActions } from "@/components/parley/app/landings"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyLandingsScreen } from "@/components/parley/screens/landings-screen"

function LandingsPage() {
  const { data } = useParley()
  const router = useRouter()
  const actions = useLandingActions()
  if (!data) return null
  return <ParleyLandingsScreen pages={(data.landings ?? []).map((page) => landingItem(data, page))} newHref={formsToEdit(data).length || !data.forms.length ? paths.landingStart() : undefined} onNavigate={(href) => router.push(href)} {...actions} />
}

export { LandingsPage }
