"use client"

import * as React from "react"

import { readAddresses, safeLink, startMail, withoutLost } from "@/lib/form-mail"
import { idsIn, mailQuestions, nameIn, type FormContent, type FormMail, type FormMailKind } from "@/lib/form-model"
import { ParleyInsert } from "@/components/parley/blocks/insert"
import { ParleyField, ParleyTextArea } from "@/components/parley/ui/field"
import { ParleySelect } from "@/components/parley/ui/select"
import { ParleySwitchRow } from "@/components/parley/ui/switch-row"

/** What one of the emails of a form says and who gets it: the one for the person who answered, or the one for you. */
function ParleyMailEditor({ kind, content, mail, on, owner, onOn, onChange }: { kind: FormMailKind; content: FormContent; /** Leave it out while nobody has written it yet. */ mail?: FormMail; on: boolean; /** Your address. Your own email goes there until you name others. */ owner: string; onOn: (on: boolean) => void; onChange: (mail: FormMail) => void }) {
  const theirs = kind === "thanks"
  const start = startMail(kind, theirs ? content.language : "en")
  /* The usual words are not saved as someone's own, so they go on following the language. */
  const now = mail ?? { ...start, subject: "", text: "" }
  const asked = mailQuestions(content)
  const change = (part: Partial<FormMail>) => onChange({ ...now, ...part })
  /* Someone who writes sees the number of an answer. What is kept is its id. */
  const shown = (text: string) => nameIn(withoutLost(text, content), content)
  const kept = (text: string) => idsIn(text, content)
  const [left, setLeft] = React.useState<Record<string, boolean>>({})
  const leave = (field: string) => () => setLeft((all) => ({ ...all, [field]: true }))
  const { bad } = readAddresses(now.to)
  const wrongReply = now.replyTo.trim() && readAddresses(now.replyTo).good.length !== 1
  const button = now.button ?? { label: "", link: "" }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <ParleySwitchRow
        label={theirs ? "Send an email to the person who answered" : "Send me an email for each answer"}
        hint={theirs && !asked.length ? "Your form does not ask for an email address, so nobody gets it. Add a question for one." : undefined}
        checked={on}
        onCheckedChange={onOn}
      />
      {theirs ? (
        asked.length > 1 && <ParleySelect show label="Send it to" options={[{ value: "first", label: "The first address they give" }, ...asked.map((one) => ({ value: one.id, label: nameIn(one.title, content) || "A question with no words" }))]} value={asked.some((one) => one.id === now.to) ? now.to : "first"} onValueChange={(to) => change({ to: to === "first" ? "" : to })} />
      ) : (
        <ParleyField label="Send it to" inputMode="email" autoCapitalize="none" spellCheck={false} placeholder={owner} hint="For more people, put a comma between the addresses." error={left.to && bad.length ? `This is not an email address: ${bad.slice(0, 2).join(", ")}` : undefined} value={now.to} onBlur={leave("to")} onChange={(event) => change({ to: event.target.value })} />
      )}
      <ParleyField label="Subject" maxLength={150} placeholder={shown(start.subject)} value={shown(now.subject)} onChange={(event) => change({ subject: kept(event.target.value) })} />
      <div className="grid gap-1.5">
        <ParleyTextArea label="Text" maxLength={5000} inputClassName="min-h-32" placeholder={start.text} value={shown(now.text)} onChange={(event) => change({ text: kept(event.target.value) })} />
        <ParleyInsert content={content} label="Goes at the end of the text" onPick={(id) => change({ text: `${(now.text || start.text).trimEnd()} {{${id}}}` })} />
      </div>
      <ParleySwitchRow label="Show the answers in it" hint={theirs ? "They get a copy of what they wrote." : "You read the answer without opening the app."} checked={now.answers} onCheckedChange={(answers) => change({ answers })} />
      <fieldset className="grid gap-3 border-t border-line pt-5">
        <legend className="sr-only">Button</legend>
        <ParleyField label="Words on a button" maxLength={60} placeholder="Such as Book your next class" hint="Leave it empty for an email without a button." value={button.label} onChange={(event) => change({ button: { ...button, label: event.target.value } })} />
        {button.label && <ParleyField label="Where the button goes" inputMode="url" autoCapitalize="none" spellCheck={false} placeholder="https://" error={left.link && !safeLink(button.link) ? "Write a web address, such as example.com/classes. Without one the button is left out." : undefined} value={button.link} onBlur={leave("link")} onChange={(event) => change({ button: { ...button, link: event.target.value } })} />}
      </fieldset>
      <ParleyField label="Replies go to" inputMode="email" autoCapitalize="none" spellCheck={false} placeholder={theirs ? owner : "The person who answered"} error={left.replyTo && wrongReply ? "Write one email address." : undefined} value={now.replyTo} onBlur={leave("replyTo")} onChange={(event) => change({ replyTo: event.target.value })} />
    </div>
  )
}

export { ParleyMailEditor }
