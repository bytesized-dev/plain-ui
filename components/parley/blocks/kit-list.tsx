"use client"

import * as React from "react"

import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import { themeOfKit, type FormKit } from "@/lib/form-kit"
import { cn } from "@/lib/utils"
import { CopyIcon } from "@/components/icons/copy"
import { MoreIcon } from "@/components/icons/more"
import { StarIcon } from "@/components/icons/star"
import { TrashIcon } from "@/components/icons/trash"
import { ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm } from "@/components/parley/ui/dialog"
import { ParleyLogo } from "@/components/parley/ui/logo"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuSeparator, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { ParleyTag } from "@/components/parley/ui/tag"
import { PARLEY_FONTS, ParleyThemeCard } from "@/components/parley/ui/theme"
import { toast } from "@/components/ui/toast"

type ParleyKitActions = { onCopy?: (id: string) => SaveAnswer; /** New forms start with this one. */ onFirst?: (id: string) => SaveAnswer; onDelete?: (id: string) => SaveAnswer }

/** Copy, use for new forms and delete. Delete asks first. */
function ParleyKitMenu({ kit, first, onCopy, onFirst, onDelete }: ParleyKitActions & { kit: FormKit; first?: boolean }) {
  const [deleting, setDeleting] = React.useState(false)
  const run = async (action: () => SaveAnswer) => {
    const done = await attempt(action, "It did not work. Try again.")
    if (!done.ok) toast.error(done.message)
  }
  return (
    <>
      <ParleyMenu>
        <ParleyMenuTrigger asChild>
          <ParleyIconButton label={`Menu of ${kit.name}`}><MoreIcon /></ParleyIconButton>
        </ParleyMenuTrigger>
        <ParleyMenuContent align="end">
          {onFirst && !first && (
            <ParleyMenuItem onSelect={() => void run(() => onFirst(kit.id))}>
              <StarIcon />
              Use it for new forms
            </ParleyMenuItem>
          )}
          {onCopy && (
            <ParleyMenuItem onSelect={() => void run(() => onCopy(kit.id))}>
              <CopyIcon />
              Make a copy
            </ParleyMenuItem>
          )}
          {onDelete && (
            <>
              <ParleyMenuSeparator />
              <ParleyMenuItem onSelect={() => setDeleting(true)} className="text-danger-ink">
                <TrashIcon />
                Delete
              </ParleyMenuItem>
            </>
          )}
        </ParleyMenuContent>
      </ParleyMenu>
      {onDelete && <ParleyConfirm open={deleting} onOpenChange={setDeleting} title={`Delete ${kit.name}?`} description={`The forms that use it keep their look.${first ? " New forms start with a ready made look again." : ""}`} action="Delete the kit" onConfirm={() => onDelete(kit.id)} />}
    </>
  )
}

/** Brand kits as cards: the look, the logo, the colours, and how many forms use each. */
function ParleyKits({ kits, first, uses, hrefOf, onNavigate, ...actions }: ParleyKitActions & { kits: FormKit[]; /** The kit that new forms start with. */ first?: string; /** How many forms use each, by id. */ uses: Record<string, number>; hrefOf: (id: string) => string; onNavigate?: (href: string) => void }) {
  return (
    <ul aria-label="Brand kits" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {kits.map((kit) => {
        const href = hrefOf(kit.id)
        const count = uses[kit.id] ?? 0
        return (
          <li key={kit.id} className="relative flex min-w-0 flex-col rounded-(--card-radius) border border-line bg-surface transition-colors hover:border-line-strong">
            <div aria-hidden style={{ background: kit.theme.page }} className="relative overflow-hidden rounded-t-[15px] border-b border-line">
              <ParleyThemeCard theme={themeOfKit(kit)} className={cn("h-36", kit.theme.logo && "pt-9")} />
              {kit.theme.logo && <span style={{ color: kit.theme.ink }} className="absolute start-4 top-4"><ParleyLogo logo={{ ...kit.theme.logo, alt: "" }} className="h-6 max-w-24" /></span>}
            </div>
            <div className="flex flex-1 items-start gap-2 p-4 pe-2.5 pb-2">
              <h2 className="min-w-0 flex-1 text-[15px] leading-snug font-medium wrap-anywhere">
                <a href={href} onClick={(event) => followLink(event, href, onNavigate)} className="outline-none after:absolute after:inset-0 after:rounded-(--card-radius) focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-(--focus)">
                  {kit.name}
                </a>
              </h2>
              <div className="relative z-10 -mt-1"><ParleyKitMenu kit={kit} first={first === kit.id} {...actions} /></div>
            </div>
            <div className="grid gap-2.5 px-4 pb-4 text-[13px] text-ink-2">
              <div className="flex items-center justify-between gap-3">
                <span aria-hidden className="flex -space-x-1">
                  {kit.colours.slice(0, 6).map((color) => <span key={color} style={{ background: color }} className="size-5 rounded-full border-2 border-surface shadow-[0_0_0_1px_var(--line-strong)]" />)}
                </span>
                <span className="truncate">{PARLEY_FONTS.find((font) => font.value === kit.theme.font)?.label}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                {count ? (count === 1 ? "1 form uses it" : `${count} forms use it`) : "No form uses it yet"}
                {first === kit.id && <ParleyTag tone="brand">For new forms</ParleyTag>}
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export { ParleyKitMenu, ParleyKits, type ParleyKitActions }
