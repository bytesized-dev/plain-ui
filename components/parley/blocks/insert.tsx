"use client"

import { nameIn, type FormContent } from "@/lib/form-model"
import { VariableIcon } from "@/components/icons/variable"
import { ParleyButton } from "@/components/parley/ui/button"
import { kindInfo } from "@/components/parley/ui/kind"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuLabel, ParleyMenuTrigger } from "@/components/parley/ui/menu"

/** Picks an earlier answer, a variable or a value from the link, to stand in a text. Put "{{id}}" where it goes. */
function ParleyInsert({ content, before = content.questions.length, label = "Goes at the end of the title", onPick }: { content: FormContent; /** Only the questions before this one. */ before?: number; /** Over the list: where it goes. */ label?: string; onPick: (id: string) => void }) {
  const earlier = content.questions.slice(0, before).filter((one) => !["statement", "file", "voice", "video", "grid", "signature", "payment", "tick"].includes(one.kind))
  const counted = [...(content.quiz || content.questions.some((one) => one.options?.some((option) => option.points) || one.acts?.some((act) => act.about === "score")) ? [{ id: "score", name: "The points" }] : []), ...(content.variables ?? [])]
  if (!earlier.length && !content.hidden.length && !counted.length) return null
  return (
    <ParleyMenu>
      <ParleyMenuTrigger asChild>
        <ParleyButton kind="quiet" className="w-fit px-2">
          <VariableIcon />
          Use an earlier answer
        </ParleyButton>
      </ParleyMenuTrigger>
      <ParleyMenuContent align="start" className="max-h-80 w-72 overflow-y-auto">
        <ParleyMenuLabel>{label}</ParleyMenuLabel>
        {earlier.map((one) => (
          <ParleyMenuItem key={one.id} onSelect={() => onPick(one.id)}>
            <span className="w-5 text-ink-2 tabular-nums">{content.questions.indexOf(one) + 1}</span>
            <span className="truncate">{nameIn(one.title, content) || kindInfo(one.kind).label}</span>
          </ParleyMenuItem>
        ))}
        {counted.map((one) => (
          <ParleyMenuItem key={one.id} onSelect={() => onPick(one.id)}>
            <span className="truncate">{one.name}</span>
          </ParleyMenuItem>
        ))}
        {content.hidden.map((name) => (
          <ParleyMenuItem key={name} onSelect={() => onPick(name)}>
            <span className="truncate">{name}, from the link</span>
          </ParleyMenuItem>
        ))}
      </ParleyMenuContent>
    </ParleyMenu>
  )
}

export { ParleyInsert }
