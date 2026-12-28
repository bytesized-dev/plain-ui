"use client"

import * as React from "react"

import { useFollowed, useLatest } from "@/lib/block-hooks"
import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import { useSaved } from "@/lib/use-saved"
import { cn } from "@/lib/utils"
import { ChevronRightIcon } from "@/components/icons/chevron-right"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyField, ParleyTextArea } from "@/components/parley/ui/field"
import { ParleySelect, type ParleyOption } from "@/components/parley/ui/select"
import { FieldError } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

type ParleySection = { id: string; label: string; href: string; icon?: React.ReactNode; hint?: string }

/** The pages of the settings. A narrow list beside the page, or with `large` the whole page of a phone. */
function ParleySettingsNav({ sections, active, onNavigate, large = false, className }: { sections: ParleySection[]; active?: string; onNavigate?: (href: string) => void; large?: boolean; className?: string }) {
  return (
    <nav aria-label="Settings" className={className}>
      <ul className={cn("grid gap-0.5", large && "gap-0 divide-y divide-line overflow-hidden rounded-(--card-radius) border border-line bg-surface")}>
        {sections.map((section) => (
          <li key={section.id}>
            <a
              href={section.href}
              aria-current={section.id === active ? "page" : undefined}
              onClick={(event) => followLink(event, section.href, onNavigate)}
              className={cn(
                "flex items-center gap-2.5 focus-ring-inset aria-[current=page]:bg-hover [&_svg]:size-4 [&_svg]:shrink-0",
                large ? "min-h-15 gap-3.5 px-4 py-2.5 text-[15px]" : "h-9 rounded-lg px-2.5 text-ink hover:bg-hover"
              )}
            >
              {section.icon}
              <span className="min-w-0 flex-1">
                <span className="block">{section.label}</span>
                {large && section.hint && <span className="block text-[13px] font-normal text-ink-2">{section.hint}</span>}
              </span>
              {large && <ChevronRightIcon aria-hidden play="none" className="text-ink-2" />}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Settings that belong together, with their name above them and a line between each. */
function ParleySettingGroup({ title, description, action, className, children }: { title?: string; description?: React.ReactNode; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className={cn("grid grid-cols-[minmax(0,1fr)] gap-3", className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="grid gap-0.5">
            <h2 className="text-[15px] font-semibold">{title}</h2>
            {description && <p className="max-w-prose text-ink-2">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div className="divide-y divide-line border-y border-line">{children}</div>
    </section>
  )
}

/** One line of a group: what it is on the left, how it is set on the right. */
function ParleySettingRow({ title, hint, error, labelFor, id, children, className }: { title: string; hint?: React.ReactNode; error?: string; labelFor?: string; id?: string; children?: React.ReactNode; className?: string }) {
  const Title = labelFor ? "label" : "p"
  return (
    <div className={cn("flex min-w-0 flex-wrap items-center justify-between gap-x-6 gap-y-2.5 px-0.5 py-3.5", className)}>
      <div className="min-w-0 flex-1 basis-52">
        <Title {...(labelFor && { htmlFor: labelFor })} id={id} className="block font-medium">
          {title}
        </Title>
        {hint && <p className="mt-0.5 text-[13.5px] leading-snug text-ink-2">{hint}</p>}
        <FieldError className="mt-1">{error}</FieldError>
      </div>
      {children}
    </div>
  )
}

function ParleySettingSwitch({ title, hint, value, onSave }: { title: string; hint?: React.ReactNode; value: boolean; onSave: (value: boolean) => SaveAnswer }) {
  const id = React.useId()
  const { shown, error, save } = useSaved(value, onSave)
  return (
    <ParleySettingRow title={title} hint={hint} error={error} labelFor={id}>
      <Switch id={id} checked={shown} onCheckedChange={save} />
    </ParleySettingRow>
  )
}

function ParleySettingSelect({ title, hint, value, options, onSave }: { title: string; hint?: React.ReactNode; value: string; options: ParleyOption[]; onSave: (value: string) => SaveAnswer }) {
  const id = React.useId()
  const { shown, error, save } = useSaved(value, onSave)
  return (
    <ParleySettingRow title={title} hint={hint} error={error} labelFor={id}>
      <ParleySelect id={id} options={options} value={shown} onValueChange={save} />
    </ParleySettingRow>
  )
}

/** Text that is saved with a button, which shows once there is something to save. */
function ParleySettingText({ title, hint, value, onSave, lines = false, placeholder, maxLength, required = false, autoComplete }: { title: string; hint?: string; value: string; onSave: (value: string) => SaveAnswer; /** Room for more than one line. */ lines?: boolean; placeholder?: string; maxLength?: number; required?: boolean; autoComplete?: string }) {
  /* What is typed while a save is on its way stays. */
  const [typing, setTyping] = React.useState(false)
  const [text, setText] = useFollowed(value, typing)
  const newest = useLatest(() => text)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState("")
  const [saved, setSaved] = React.useState(false)
  const field = React.useRef<HTMLFormElement>(null)
  const changed = text.trim() !== value.trim()
  const Field: React.ElementType = lines ? ParleyTextArea : ParleyField

  async function save(event: React.FormEvent) {
    event.preventDefault()
    if (pending || !changed) return
    if (required && !text.trim()) return setError("This can't be empty.")
    setPending(true)
    setError("")
    const done = await attempt(() => onSave(text.trim()), "It was not saved. Try again.")
    setPending(false)
    if (!done.ok) return setError(done.message)
    setSaved(true)
    if (newest() !== text) return
    setTyping(false)
    /* The buttons go away, so the focus goes back to the text. Not when someone went on already. */
    const at = document.activeElement
    if (at?.contains(field.current) || field.current?.contains(at)) field.current?.querySelector<HTMLElement>("input, textarea")?.focus()
  }

  return (
    <form ref={field} onSubmit={save} className="grid gap-3 px-0.5 py-4">
      <Field
        label={title}
        hint={hint}
        error={error}
        value={text}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete={autoComplete}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
          setText(event.target.value)
          setTyping(true)
          setError("")
          setSaved(false)
        }}
      />
      {changed && (
        <div className="flex justify-end gap-2">
          <ParleyButton
            type="button"
            kind="quiet"
            size="sm"
            onClick={() => {
              setText(value)
              setTyping(false)
              setError("")
              field.current?.querySelector<HTMLElement>("input, textarea")?.focus()
            }}
          >
            Undo
          </ParleyButton>
          <ParleyButton type="submit" size="sm" pending={pending}>Save</ParleyButton>
        </div>
      )}
      <p role="status" className="sr-only">{saved && !changed ? "Saved" : ""}</p>
    </form>
  )
}

export { ParleySettingGroup, ParleySettingRow, ParleySettingSelect, ParleySettingSwitch, ParleySettingText, ParleySettingsNav, type ParleySection }
