"use client"

import * as React from "react"

import { followLink, type SaveAnswer } from "@/lib/block-utils"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleySettingGroup, ParleySettingRow, ParleySettingText } from "@/components/parley/blocks/settings"
import { ParleySpacePeople } from "@/components/parley/blocks/space-people"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm } from "@/components/parley/ui/dialog"

/** One space: its name, who sees it, and the way to delete it. */
function ParleySpaceScreen({ name, forms, backHref, onRename, onDelete, onNavigate, ...people }: React.ComponentProps<typeof ParleySpacePeople> & { name: string; /** How many forms are in it. */ forms: number; backHref: string; onRename?: (name: string) => SaveAnswer; /** Leave it out for the last space. */ onDelete?: () => SaveAnswer; onNavigate?: (href: string) => void }) {
  const [asking, setAsking] = React.useState(false)
  return (
    <ParleyPage
      title={name}
      description={`A space with ${forms === 1 ? "1 form" : `${forms} forms`}.`}
      action={
        <ParleyIconButton label="Its forms" asChild>
          <a href={backHref} onClick={(event) => followLink(event, backHref, onNavigate)}><ArrowLeftIcon /></a>
        </ParleyIconButton>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
        <section aria-label="Who sees it" className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <h2 className="text-[15px] font-semibold">Who sees it</h2>
          <ParleySpacePeople {...people} />
        </section>
        {onRename && (
          <ParleySettingGroup title="The space">
            <ParleySettingText title="Name" value={name} required maxLength={40} onSave={onRename} />
            {onDelete && (
              <ParleySettingRow title="Delete the space" hint="Its forms move to your first space.">
                <ParleyButton kind="outline" className="text-danger-ink" onClick={() => setAsking(true)}>Delete</ParleyButton>
              </ParleySettingRow>
            )}
          </ParleySettingGroup>
        )}
      </div>
      {onDelete && <ParleyConfirm open={asking} onOpenChange={setAsking} title={`Delete ${name}?`} description="Its forms and their answers stay. They move to your first space, with everyone who sees that one." action="Delete the space" onConfirm={onDelete} />}
    </ParleyPage>
  )
}

export { ParleySpaceScreen }
