"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { followLink } from "@/lib/block-utils"
import { mayOf } from "@/lib/form-team"
import { FORM_LANGUAGES } from "@/lib/form-words"
import type { ParleySpace } from "@/components/parley/app/api"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { THEMES } from "@/components/parley/app/themes"
import { ParleySettingGroup, ParleySettingRow, ParleySettingSelect, ParleySettingText } from "@/components/parley/blocks/settings"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"

/** The workspace: what its emails say, how a new form starts, and its spaces. */
export default function Workspace() {
  const { data, store } = useParley()
  const router = useRouter()
  const [naming, setNaming] = React.useState<ParleySpace>()
  const [deleting, setDeleting] = React.useState<ParleySpace>()
  const [last, setLast] = React.useState<ParleySpace>()
  const asked = naming ?? deleting
  if (asked && asked !== last) setLast(asked)
  if (!data) return null
  const { preferences, spaces, forms } = data
  const { manages } = mayOf(data.members, data.account.id)
  const others = spaces.filter((one) => one.id !== last?.id)
  return (
    <>
      <ParleySettingGroup title="In your emails">
        <ParleySettingText title="Name of the workspace" hint="People see it when you email them a form." value={preferences.organization} maxLength={80} onSave={(organization) => store.savePreferences({ organization })} />
        <ParleySettingText title="Replies go to" hint="When someone writes back to an email of a form." value={preferences.replyTo} required maxLength={200} autoComplete="email" onSave={(replyTo) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(replyTo) ? store.savePreferences({ replyTo }) : { error: "Write an email address, such as name@example.com." })} />
      </ParleySettingGroup>
      <ParleySettingGroup title="A new form starts with">
        <ParleySettingSelect title="Look" value={preferences.theme} options={[...(data.kits ?? []), ...THEMES].map(({ id, name }) => ({ value: id, label: name }))} onSave={(theme) => store.savePreferences({ theme })} />
        <ParleySettingSelect title="Language" hint="Of the buttons and the messages. Your questions stay as you write them." value={preferences.language} options={FORM_LANGUAGES} onSave={(language) => store.savePreferences({ language })} />
      </ParleySettingGroup>
      <ParleySettingGroup title="Spaces" description="Forms that belong together.">
        {spaces.map((space) => {
          const count = forms.filter((form) => form.spaceId === space.id).length
          return (
            <ParleySettingRow key={space.id} title={space.name} hint={`${count === 1 ? "1 form" : `${count} forms`}${space.people ? ", only some people see it" : ""}`}>
              <span className="flex flex-wrap justify-end gap-2">
                <ParleyButton asChild kind="outline" size="sm">
                  <a href={paths.spacePeople(space.id)} aria-label={`Who sees ${space.name}`} onClick={(event) => followLink(event, paths.spacePeople(space.id), router.push)}>Who sees it</a>
                </ParleyButton>
                {manages && <ParleyButton kind="outline" size="sm" aria-label={`Rename ${space.name}`} onClick={() => setNaming(space)}>Rename</ParleyButton>}
                {manages && spaces.length > 1 && <ParleyButton kind="outline" size="sm" aria-label={`Delete ${space.name}`} onClick={() => setDeleting(space)}>Delete</ParleyButton>}
              </span>
            </ParleySettingRow>
          )
        })}
      </ParleySettingGroup>
      <ParleyFormDialog
        open={!!naming}
        onOpenChange={(open) => !open && setNaming(undefined)}
        title="Rename the space"
        submit="Save"
        onSubmit={(form) => {
          const name = String(form.get("name")).trim()
          return name ? store.saveSpace({ id: last!.id, name }) : { error: "Give it a name." }
        }}
      >
        <ParleyField name="name" label="Name" maxLength={40} defaultValue={last?.name} />
      </ParleyFormDialog>
      <ParleyConfirm open={!!deleting} onOpenChange={(open) => !open && setDeleting(undefined)} title={`Delete ${last?.name ?? ""}?`} description={`Its forms are kept. They move to ${others[0]?.name ?? "another space"}, with everyone who sees that one.`} action="Delete the space" onConfirm={() => store.deleteSpace(last!.id)} />
    </>
  )
}
