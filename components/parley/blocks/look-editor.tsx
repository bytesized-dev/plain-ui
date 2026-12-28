"use client"

import * as React from "react"

import type { SaveAnswer } from "@/lib/block-utils"
import { hardToRead, type FormContent, type FormTheme } from "@/lib/form-model"
import { FORM_LANGUAGES } from "@/lib/form-words"
import { cn } from "@/lib/utils"
import { SwatchBookIcon } from "@/components/icons/swatch-book"
import { ParleyFieldGroup, ParleyThemeFields } from "@/components/parley/blocks/theme-fields"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { ParleySegment } from "@/components/parley/ui/segment"
import { ParleySelect } from "@/components/parley/ui/select"
import { ParleySwitchRow } from "@/components/parley/ui/switch-row"
import { ParleyThemeCard } from "@/components/parley/ui/theme"

type ParleyLookEditorProps = {
  content: FormContent
  /** The ready made looks. */
  themes: FormTheme[]
  /** The looks of your brand kits, over the ready made ones. */
  kits?: FormTheme[]
  /** The kit this form uses has changed since. Its new look is in `kits`. */
  kitChanged?: boolean
  onEdit: (content: FormContent, key?: string) => void
  /** Makes a brand kit from the look of this form. */
  onKeepKit?: (name: string) => SaveAnswer
  onUpload?: (file: File) => Promise<{ src: string } | { error: string }>
  className?: string
}

/** Picks a look and changes it: logo, colours, type, corners and a picture. It says so when a colour is hard to read. */
function ParleyLookEditor({ content, themes, kits = [], kitChanged, onEdit, onKeepKit, onUpload, className }: ParleyLookEditorProps) {
  const [tab, setTab] = React.useState<"looks" | "own">("looks")
  const [keeping, setKeeping] = React.useState(false)
  const { theme } = content
  const edit = (change: Partial<FormTheme>, key?: string) => onEdit({ ...content, theme: { ...theme, ...change, id: "own", name: "Your own" } }, key && `theme-${key}`)
  const wrong = hardToRead(theme)
  const kit = kits.find((one) => one.id === theme.id)
  const looks = (list: FormTheme[]) => (
    <ul className="grid grid-cols-2 gap-3">
      {list.map((one) => (
        <li key={one.id}>
          <button type="button" aria-pressed={theme.id === one.id} onClick={() => onEdit({ ...content, theme: one })} className="group/look grid w-full cursor-pointer gap-1.5 rounded-[14px] text-start outline-none">
            <ParleyThemeCard theme={one} className="w-full rounded-[14px] border border-line px-3 group-aria-pressed/look:shadow-[0_0_0_2px_var(--page),0_0_0_4px_var(--brand)] group-focus-visible/look:outline-2 group-focus-visible/look:outline-offset-4 group-focus-visible/look:outline-(--focus)" />
            <span className="px-1 text-[13px] wrap-anywhere text-ink-2 group-aria-pressed/look:font-medium group-aria-pressed/look:text-ink">{one.name}</span>
          </button>
        </li>
      ))}
    </ul>
  )
  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] content-start gap-5", className)}>
      <ParleySegment label="Look" options={[{ value: "looks", label: kits.length ? "Looks" : "Ready made" }, { value: "own", label: "Your own" }]} value={tab} onValueChange={setTab} />
      {kit && kitChanged && (
        <ParleyNotice title={`${kit.name} has changed`} action={<ParleyButton size="sm" kind="outline" onClick={() => onEdit({ ...content, theme: kit })}>Use the new look</ParleyButton>}>
          This form still has the look from before.
        </ParleyNotice>
      )}
      {wrong.length > 0 && <ParleyNotice tone="warn" title="Hard to read">{wrong.join(" ")}</ParleyNotice>}
      {tab === "own" ? (
        <ParleyThemeFields theme={theme} onEdit={edit} onUpload={onUpload} />
      ) : kits.length ? (
        <>
          <ParleyFieldGroup title="Your brand kits">{looks(kits)}</ParleyFieldGroup>
          <ParleyFieldGroup title="Ready made">{looks(themes)}</ParleyFieldGroup>
        </>
      ) : (
        looks(themes)
      )}
      {tab === "own" && onKeepKit && (
        <ParleyFieldGroup title="Use it again">
          <ParleyButton kind="outline" className="justify-self-start" onClick={() => setKeeping(true)}>
            <SwatchBookIcon />
            Keep it as a brand kit
          </ParleyButton>
        </ParleyFieldGroup>
      )}
      <ParleyFieldGroup title="The page">
        <ParleySwitchRow label="Show how far they are" checked={content.progress} onCheckedChange={(progress) => onEdit({ ...content, progress })} />
        <ParleySwitchRow label="Number the questions" checked={content.numbers} onCheckedChange={(numbers) => onEdit({ ...content, numbers })} />
        <ParleySelect show label="Language of the buttons" options={FORM_LANGUAGES.filter((one) => one.value === content.language || !content.translations?.[one.value])} value={content.language} onValueChange={(language) => onEdit({ ...content, language })} />
        <p className="text-[13px] text-ink-2">Your own words stay as you wrote them.</p>
      </ParleyFieldGroup>
      {onKeepKit && (
        <ParleyFormDialog
          open={keeping}
          onOpenChange={setKeeping}
          title="Keep this look"
          description="It becomes a brand kit that your other forms can use."
          submit="Keep it"
          onSubmit={(form) => {
            const name = String(form.get("name")).trim()
            return name ? onKeepKit(name) : { error: "Give it a name." }
          }}
        >
          <ParleyField name="name" label="Name" maxLength={40} />
        </ParleyFormDialog>
      )}
    </div>
  )
}

export { ParleyLookEditor, type ParleyLookEditorProps }
