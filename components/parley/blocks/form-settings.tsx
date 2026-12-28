"use client"

import * as React from "react"

import { followLink, type SaveAnswer } from "@/lib/block-utils"
import type { FormSettings } from "@/lib/form-model"
import { ParleySettingGroup, ParleySettingRow, ParleySettingSelect, ParleySettingSwitch, ParleySettingText } from "@/components/parley/blocks/settings"
import { ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyButton } from "@/components/parley/ui/button"
import { CopyButton } from "@/components/ui/copy-button"

const day = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" })
/** Read as a day here, not as a moment in another time zone. */
const readDay = (text: string) => new Date(`${text}T12:00:00`)

/** Who can answer a form, from when to when, and what happens with each one. */
function ParleyFormSettings({ settings, answers = 0, asksEmail = false, today, onChange, messagesHref, onNavigate }: { settings: FormSettings; /** How many it has, so a limit that is already reached is refused. */ answers?: number; /** The form asks for an email address, so one answer for each address can be counted. */ asksEmail?: boolean; /** As yyyy-mm-dd. */ today: string; onChange: (settings: FormSettings) => SaveAnswer; /** Where the emails are written. Without it there is no link. */ messagesHref?: string; onNavigate?: (href: string) => void }) {
  const [ending, setEnding] = React.useState(false)
  const change = (part: Partial<FormSettings>) => onChange({ ...settings, ...part })
  const [guarding, setGuarding] = React.useState(false)
  const opens = settings.opensAt && settings.opensAt > today ? `It opens on ${day.format(readDay(settings.opensAt))}.` : ""
  const says = [settings.closesAt && `after ${day.format(readDay(settings.closesAt))}`, settings.limit && `after ${settings.limit.toLocaleString("en-US")} answers`].filter(Boolean).join(", or ")

  return (
    <div className="grid gap-8">
      <ParleySettingGroup title="Getting in">
        <ParleySettingSwitch title="Take answers" hint="Off: people read your closing words instead of the form." value={!settings.closed} onSave={(on) => change({ closed: !on })} />
        <ParleySettingRow title="Open and close by itself" hint={[opens, says ? `It closes ${says}.` : "It stays open."].filter(Boolean).join(" ")}>
          <ParleyButton kind="outline" size="sm" aria-label="Change when it opens and closes" onClick={() => setEnding(true)}>{opens || says ? "Change" : "Set the days"}</ParleyButton>
        </ParleySettingRow>
        <ParleySettingRow title="Password" hint={settings.password ? "People write it before they see the form." : "Anyone with the link gets in."}>
          <span className="flex gap-2">
            {settings.password && <CopyButton value={settings.password} label="Copy the password" className="size-9" />}
            <ParleyButton kind="outline" size="sm" aria-label={settings.password ? "Change the password" : undefined} onClick={() => setGuarding(true)}>{settings.password ? "Change" : "Set a password"}</ParleyButton>
          </span>
        </ParleySettingRow>
        <ParleySettingSelect
          title="How often one person can answer"
          hint={settings.once === "browser" ? "Counted by browser, so yours counts too. Use Preview to try the form." : settings.once === "email" ? (asksEmail ? "Counted by the first email address in the form." : "The form asks for no email address, so nothing is held back yet.") : undefined}
          value={settings.once ?? "often"}
          options={[{ value: "often", label: "As often as they like" }, { value: "browser", label: "Once from each browser" }, { value: "email", label: "Once for each email address" }]}
          onSave={(once) => change({ once: once === "often" ? undefined : (once as FormSettings["once"]) })}
        />
        <ParleySettingText title="What people read when it is closed" lines maxLength={300} value={settings.closedText} onSave={(closedText) => change({ closedText })} />
      </ParleySettingGroup>
      <ParleySettingGroup
        title="With each answer"
        action={
          messagesHref && (
            <a href={messagesHref} onClick={(event) => followLink(event, messagesHref, onNavigate)} className="rounded-[6px] font-medium underline underline-offset-4 focus-ring">
              Write the emails
            </a>
          )
        }
      >
        <ParleySettingSwitch title="Send me an email" value={settings.notify} onSave={(notify) => change({ notify })} />
        <ParleySettingSwitch title="Send them a copy" hint="It goes to the first email address they write in the form." value={settings.copy} onSave={(copy) => change({ copy })} />
        <ParleySettingSwitch title="Keep answers that are not finished" hint="You see how far people came. Say so in the form if you keep them." value={settings.partial} onSave={(partial) => change({ partial })} />
      </ParleySettingGroup>
      <ParleyFormDialog
        open={ending}
        onOpenChange={setEnding}
        title="Open and close by itself"
        description="Leave a field empty when it doesn't matter. It closes at whichever end comes first."
        submit="Save"
        onSubmit={(form) => {
          const opensAt = String(form.get("opensAt") ?? "")
          const closesAt = String(form.get("closesAt") ?? "")
          const typed = String(form.get("limit") ?? "").trim()
          const limit = Number(typed)
          if (closesAt && closesAt < today) return { error: "That day is over. Pick today or a later day." }
          if (opensAt && closesAt && opensAt > closesAt) return { error: "It would close before it opens. Change one of the days." }
          if (typed && (!Number.isInteger(limit) || limit < 1)) return { error: "Write a whole number of answers, 1 or more." }
          if (typed && limit <= answers) return { error: `It has ${answers.toLocaleString("en-US")} answers already. Write a higher number.` }
          return change({ opensAt: opensAt || undefined, closesAt: closesAt || undefined, limit: typed ? limit : undefined })
        }}
      >
        <ParleyField name="opensAt" label="First day" type="date" defaultValue={settings.opensAt ?? ""} />
        <ParleyField name="closesAt" label="Last day" type="date" min={today} defaultValue={settings.closesAt ?? ""} />
        <ParleyField name="limit" label="Number of answers" type="number" inputMode="numeric" min={1} defaultValue={settings.limit ?? ""} />
      </ParleyFormDialog>
      <ParleyFormDialog
        open={guarding}
        onOpenChange={setGuarding}
        title={settings.password ? "Change the password" : "Set a password"}
        description="Send it with the link. Everyone uses the same one, so don't take one you use yourself."
        submit="Save"
        onSubmit={(form) => {
          const password = String(form.get("password")).trim()
          if (password && password.length < 4) return { error: "Use at least 4 letters or numbers." }
          return change({ password: password || undefined })
        }}
      >
        <ParleyField name="password" label="Password" hint={settings.password ? "Leave it empty to let everyone in." : undefined} maxLength={100} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} defaultValue={settings.password ?? ""} />
      </ParleyFormDialog>
    </div>
  )
}

export { ParleyFormSettings }
