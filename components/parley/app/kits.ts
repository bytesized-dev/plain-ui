"use client"

import { useParley } from "@/components/parley/app/store"
import type { ParleyKitActions } from "@/components/parley/blocks/kit-list"
import { toast } from "@/components/ui/toast"

/** What the menu of a kit does, on its card and on its page. */
function useKitActions(): Required<ParleyKitActions> {
  const { data, store } = useParley()
  const kitOf = (id: string) => data?.kits?.find((one) => one.id === id)
  return {
    async onCopy(id) {
      const kit = kitOf(id)
      if (!kit) return
      const made = await store.addKit({ ...structuredClone(kit), name: `${kit.name.slice(0, 34)}, copy` })
      if ("error" in made) return made
      toast.success(`${made.name} is with your brand kits`)
    },
    async onFirst(id) {
      const answer = await store.savePreferences({ theme: id })
      if (answer) return answer
      toast.success(`New forms start with ${kitOf(id)?.name}`)
    },
    onDelete: (id) => store.deleteKit(id),
  }
}

export { useKitActions }
