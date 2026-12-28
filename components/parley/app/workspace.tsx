"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { localDay } from "@/lib/block-utils"
import { mayOf } from "@/lib/form-team"
import { isChanged, nameIn, stateOf, type FormRecord } from "@/lib/form-model"
import { MoreIcon } from "@/components/icons/more"
import { PencilIcon } from "@/components/icons/pencil"
import { TrashIcon } from "@/components/icons/trash"
import { UsersIcon } from "@/components/icons/users"
import type { ParleySpace } from "@/components/parley/app/api"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { when } from "@/components/parley/app/when"
import type { ParleyFormItem } from "@/components/parley/blocks/forms"
import { ParleyFormsScreen } from "@/components/parley/screens/forms-screen"
import { ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { ParleyThemeCard } from "@/components/parley/ui/theme"
import { toast } from "@/components/ui/toast"

const VIEW = "parley-view"

/** A form as the lists show it. */
const formItem = (form: FormRecord): ParleyFormItem => {
  const state = stateOf(form, localDay())
  return {
    id: form.id, name: form.name, state, changed: isChanged(form), answers: form.answers, edited: when(form.updatedAt), spaceId: form.spaceId,
    finished: form.views ? Math.min(1, form.answers / form.views) : undefined,
    href: paths.form(form.id, form.answers ? "answers" : "build"),
    cover: <ParleyThemeCard theme={form.draft.theme} title={nameIn(form.draft.welcome?.title || form.draft.questions[0]?.title || "", form.draft) || undefined} />,
  }
}

/** Does it with each of them, and says so when one of them was not saved. */
async function every(ids: string[], save: (id: string) => Promise<unknown>) {
  const problems = (await Promise.all(ids.map(save))).map(problemIn).filter(Boolean)
  if (problems.length) return { error: ids.length === 1 ? problems[0]! : `${problems.length} of ${ids.length} were not saved. Try again.` }
}

function FormsPage() {
  const { data, store } = useParley()
  const router = useRouter()
  const spaceId = useSearchParams().get("space")
  const [view, setView] = React.useState<"cards" | "lines">(() => (typeof window !== "undefined" && localStorage.getItem(VIEW) === "lines" ? "lines" : "cards"))
  if (!data) return null
  const space = data.spaces.find((one) => one.id === spaceId)
  const may = mayOf(data.members, data.account.id)
  const open = data.spaces.filter((one) => may.in(one) === "edit")
  const forms = data.forms.filter((form) => !space || form.spaceId === space.id).toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const close = (id: string, closed: boolean) => {
    const { settings } = data.forms.find((form) => form.id === id)!
    /* Opened again, a day or a number that closed it must not close it right away. */
    return store.changeForm(id, { settings: { ...settings, closed, ...(!closed && { closesAt: undefined, limit: undefined }) } })
  }
  async function bin(ids: string[]) {
    const answer = await store.deleteForms(ids)
    if (problemIn(answer)) return answer
    toast.success(ids.length === 1 ? "The form is in the bin" : `${ids.length} forms are in the bin`, {
      action: {
        label: "Undo",
        onClick: async () => {
          const back = await store.restoreForms(ids).catch(() => ({ error: "It did not work. The bin has it." }))
          if (problemIn(back)) toast.error(problemIn(back))
        },
      },
    })
  }
  return (
    <ParleyFormsScreen
      key={space?.id}
      title={space?.name}
      action={space && <SpaceMenu space={space} last={data.spaces.length === 1} />}
      forms={forms.map((form) => (open.some((one) => one.id === form.spaceId) ? formItem(form) : { ...formItem(form), locked: true, href: paths.form(form.id, "answers") }))}
      view={view}
      onViewChange={(next) => {
        setView(next)
        localStorage.setItem(VIEW, next)
      }}
      onNew={(space ? open.includes(space) : open.length > 0) ? () => router.push(paths.start + (space ? `?space=${encodeURIComponent(space.id)}` : "")) : undefined}
      onNavigate={(href) => router.push(href)}
      onRename={(id, name) => store.changeForm(id, { name })}
      onCopy={async (id) => {
        const made = await store.copyForm(id)
        if (made && "error" in made) return made
        toast.success("The copy is at the top")
      }}
      onShare={(id) => router.push(paths.form(id, "share"))}
      onClosed={close}
      spaces={open}
      onMove={(id, to) => store.changeForm(id, { spaceId: to })}
      onDelete={(id) => bin([id])}
      toBin
      binHref={paths.bin}
      many={{
        onMove: (ids, to) => every(ids, (id) => store.changeForm(id, { spaceId: to })),
        onClosed: (ids, closed) => every(ids, (id) => close(id, closed)),
        onDelete: bin,
      }}
    />
  )
}

function SpaceMenu({ space, last }: { space: ParleySpace; last: boolean }) {
  const { id, name } = space
  const { data, store } = useParley()
  const manages = !!data && mayOf(data.members, data.account.id).manages
  const router = useRouter()
  const [open, setOpen] = React.useState<"rename" | "delete">()
  const close = (next: boolean) => !next && setOpen(undefined)
  return (
    <>
      <ParleyMenu>
        <ParleyMenuTrigger asChild>
          <ParleyIconButton label={`Menu of ${name}`}>
            <MoreIcon />
          </ParleyIconButton>
        </ParleyMenuTrigger>
        <ParleyMenuContent align="end">
          <ParleyMenuItem onSelect={() => router.push(paths.spacePeople(id))}>
            <UsersIcon />
            Who sees it
          </ParleyMenuItem>
          {manages && (
            <ParleyMenuItem onSelect={() => setOpen("rename")}>
              <PencilIcon />
              Rename the space
            </ParleyMenuItem>
          )}
          {manages && !last && (
            <ParleyMenuItem onSelect={() => setOpen("delete")} className="text-danger-ink">
              <TrashIcon />
              Delete the space
            </ParleyMenuItem>
          )}
        </ParleyMenuContent>
      </ParleyMenu>
      <ParleyFormDialog
        open={open === "rename"}
        onOpenChange={close}
        title="Rename the space"
        submit="Rename"
        onSubmit={(form) => {
          const next = String(form.get("name")).trim()
          return next ? store.saveSpace({ id, name: next }) : { error: "Give it a name." }
        }}
      >
        <ParleyField name="name" label="Name" defaultValue={name} maxLength={40} />
      </ParleyFormDialog>
      <ParleyConfirm
        open={open === "delete"}
        onOpenChange={close}
        title={`Delete ${name}?`}
        description="Its forms and their answers stay. They move to your first space, with everyone who sees that one."
        action="Delete the space"
        onConfirm={async () => {
          const answer = await store.deleteSpace(id)
          if (problemIn(answer)) return answer
          router.replace(paths.home)
        }}
      />
    </>
  )
}

export { FormsPage }
