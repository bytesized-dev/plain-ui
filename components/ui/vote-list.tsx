"use client"

import * as React from "react"

import { ChevronUpIcon } from "@/components/icons/chevron-up"
import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"

import { panel, play, Problem, Roll, Said, useFlip } from "@/lib/motion-parts"

/*
 * Job: let users say what to build next. The colour behind each idea is its
 * share of the votes. A vote pushes it wider, and an idea that wins its place
 * climbs over the one above.
 */

export type VoteIdea = { id: string; title: string; votes: number; voted?: boolean }
export type VoteListLabels = { vote: (title: string) => string; place: (title: string, place: number) => string; failed: string }
const LABELS: VoteListLabels = { vote: (t) => `Vote for ${t}`, place: (t, p) => `${t} is number ${p}`, failed: "Your vote was not saved. Try again." }

type Props = Omit<React.ComponentProps<"section">, "children"> & {
  ideas: VoteIdea[]
  onVote: (id: string, voted: boolean) => SaveAnswer | Promise<SaveAnswer>
  labels?: Partial<VoteListLabels>
}

export function VoteList({ ideas: given, onVote, labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [mine, setMine] = React.useState<Record<string, boolean>>({})
  const [problem, setProblem] = React.useState("")
  const [said, setSaid] = React.useState("")
  const turn = React.useRef<Record<string, number>>({})

  const count = (one: VoteIdea, all = mine) => one.votes + (Boolean(all[one.id] ?? one.voted) ? 1 : 0) - (one.voted ? 1 : 0)
  const sort = (all: Record<string, boolean>) => [...given].sort((a, b) => count(b, all) - count(a, all) || given.indexOf(a) - given.indexOf(b))
  const ideas = sort(mine)
  const most = Math.max(1, count(ideas[0]))
  const list = useFlip<HTMLUListElement>(ideas.map((one) => one.id).join())

  async function vote(one: VoteIdea, node: Element) {
    const was = Boolean(mine[one.id] ?? one.voted)
    const next = { ...mine, [one.id]: !was }
    const my = (turn.current[one.id] = (turn.current[one.id] ?? 0) + 1)
    setMine(next)
    setProblem("")
    setSaid(words.place(one.title, sort(next).findIndex((x) => x.id === one.id) + 1))
    play(node.querySelector("[data-arrow]"), [{ transform: "none" }, { transform: `translateY(${was ? 5 : -7}px)`, opacity: 0.2 }, { transform: `translateY(${was ? -3 : 6}px)`, opacity: 0, offset: 0.5 }, { transform: "none", opacity: 1 }], { duration: 380 })
    const answer = await attempt(() => onVote(one.id, !was), words.failed)
    if (answer.ok || turn.current[one.id] !== my) return
    setMine((all) => ({ ...all, [one.id]: was }))
    setProblem(answer.message)
  }

  return (
    <section data-slot="vote-list" className={cn(panel, "w-full max-w-[336px] rounded-[26px] p-2", className)} {...props}>
      <ul ref={list} className="relative space-y-1.5">
        {ideas.map((one) => {
          const voted = Boolean(mine[one.id] ?? one.voted)
          return (
            <li key={one.id} data-flip={one.id} className="relative">
              <button
                type="button"
                aria-pressed={voted}
                aria-label={words.vote(one.title)}
                onClick={(event) => vote(one, event.currentTarget)}
                className="relative flex h-14 w-full items-center gap-3 overflow-hidden rounded-[19px] bg-fill ps-4 pe-3 text-start focus-ring-inset dark:bg-[color-mix(in_srgb,var(--raised),var(--surface)_45%)]"
              >
                <span aria-hidden className={cn("absolute inset-y-0 left-0 rounded-[19px] transition-[width,background-color] duration-[620ms] ease-spring motion-reduce:transition-none", voted ? "bg-brand/28" : "bg-ink/8")} style={{ width: `${(count(one) / most) * 100}%` }} />
                <span className="relative min-w-0 flex-1 truncate text-[14px] font-medium">{one.title}</span>
                <span className={cn("relative flex items-center gap-1 text-[17px] font-semibold tracking-[-0.03em] transition-colors", voted && "text-brand")}>
                  <span data-arrow className="flex">
                    <ChevronUpIcon className="size-4" />
                  </span>
                  <Roll>{String(count(one))}</Roll>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <Problem className={problem ? "px-3 pt-2 pb-1" : ""}>{problem}</Problem>
      <Said>{said}</Said>
    </section>
  )
}
