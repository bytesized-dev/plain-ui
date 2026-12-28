"use client"

import { useParams, useRouter } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { mayOf } from "@/lib/form-team"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleySpaceScreen } from "@/components/parley/screens/space-screen"
import { ParleyEmpty } from "@/components/parley/ui/empty"

function SpacePage() {
  const id = String(useParams().id)
  const { data, store } = useParley()
  const router = useRouter()
  if (!data) return null
  const space = data.spaces.find((one) => one.id === id)
  if (!space)
    return (
      <ParleyPage title="Space">
        <ParleyEmpty title="This space is not there any more">Its forms are in your first space.</ParleyEmpty>
      </ParleyPage>
    )
  const { manages } = mayOf(data.members, data.account.id)
  return (
    <ParleySpaceScreen
      key={space.id}
      name={space.name}
      forms={data.forms.filter((form) => form.spaceId === space.id).length}
      backHref={paths.space(space.id)}
      members={data.members}
      you={data.account.id}
      people={space.people}
      onSave={manages ? (people) => store.shareSpace(space.id, people) : undefined}
      onRename={manages ? (name) => store.saveSpace({ id: space.id, name }) : undefined}
      onDelete={
        manages && data.spaces.length > 1
          ? async () => {
              const answer = await store.deleteSpace(space.id)
              if (problemIn(answer)) return answer
              router.replace(paths.home)
            }
          : undefined
      }
      onNavigate={(href) => router.push(href)}
    />
  )
}

export { SpacePage }
