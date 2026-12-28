"use client"

import { useRouter } from "next/navigation"

import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyKitStartScreen } from "@/components/parley/screens/kit-start-screen"

function KitStartPage() {
  const { store } = useParley()
  const router = useRouter()
  return (
    <ParleyKitStartScreen
      backHref={paths.kits}
      onNavigate={(href) => router.push(href)}
      onRead={store.api.readBrand}
      onUpload={store.api.sendPicture}
      onMake={async (kit) => {
        const made = await store.addKit(kit)
        if ("error" in made) return made
        router.push(paths.kit(made.id))
      }}
    />
  )
}

export { KitStartPage }
