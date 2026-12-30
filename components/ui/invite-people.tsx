"use client"

import * as React from "react"

import { ArrowUpIcon } from "@/components/icons/arrow-up"
import { CheckIcon } from "@/components/icons/check"
import { Spinner } from "@/components/ui/spinner"
import { attempt } from "@/lib/block-utils"
import { cn } from "@/lib/utils"

import { Face, panel, play, Problem, Said, Swap } from "@/lib/motion-parts"

/*
 * Job: ask people in. An address you type closes into a face and joins the
 * others. The stack opens under the pointer, and a face that is pressed leaves.
 */

export type InvitePeopleLabels = { field: string; add: string; send: (n: number) => string; sent: (n: number) => string; remove: (email: string) => string; bad: string; twice: string; bounced: (emails: string) => string; failed: string }

const LABELS: InvitePeopleLabels = {
  field: "Email of a teammate",
  add: "Add",
  send: (n) => `Invite ${n}`,
  sent: (n) => `${n} invited`,
  remove: (e) => `Remove ${e}`,
  bad: "That is not an email address.",
  twice: "Already on the list.",
  bounced: (e) => `${e} could not be reached.`,
  failed: "Nothing was sent. Try again.",
}

type Props = Omit<React.ComponentProps<"div">, "children"> & {
  defaultEmails?: string[]
  /** The picture of someone you know. Their letters show for the others. */
  pictureOf?: (email: string) => string | undefined
  /** Sends them, and may answer the ones that could not be reached. */
  onInvite: (emails: string[]) => void | string[] | { error: string } | Promise<void | string[] | { error: string }>
  labels?: Partial<InvitePeopleLabels>
}

const nameOf = (email: string) => email.split("@")[0].replace(/[._-]+/g, " ")

export function InvitePeople({ defaultEmails = [], pictureOf, onInvite, labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [people, setPeople] = React.useState(defaultEmails)
  const [text, setText] = React.useState("")
  const [state, setState] = React.useState<"open" | "sending" | "sent">("open")
  const [lost, setLost] = React.useState<string[]>([])
  const [problem, setProblem] = React.useState("")
  const [open, setOpen] = React.useState(false)
  const field = React.useRef<HTMLInputElement>(null)
  const bar = React.useRef<HTMLFormElement>(null)
  const faces = React.useRef(new Map<string, HTMLButtonElement>())
  const came = React.useRef("")

  /* A new face starts where its address was, as wide as the words. */
  React.useLayoutEffect(() => {
    const node = faces.current.get(came.current)
    came.current = ""
    if (!node || !field.current) return
    const from = field.current.getBoundingClientRect()
    const to = node.getBoundingClientRect()
    play(
      node,
      [
        { transform: `translateX(${from.left - to.left + 30}px) scale(2.2, 0.55)`, opacity: 0, filter: "blur(6px)" },
        { transform: `translateX(${(from.left - to.left) * 0.4}px) scale(1.15, 0.92)`, opacity: 1, filter: "blur(0)", offset: 0.5 },
        { transform: "none", opacity: 1, filter: "blur(0)" },
      ],
      { duration: 460 }
    )
  }, [people])

  function add() {
    const email = text.trim().toLowerCase().replace(/[,;]$/, "")
    if (!email) return
    const wrong = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? words.bad : people.includes(email) ? words.twice : ""
    if (wrong) {
      setProblem(wrong)
      play(bar.current, [0, -6, 5, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 300, easing: "ease-out" })
      return
    }
    came.current = email
    setPeople([...people, email])
    setText("")
    setProblem("")
  }

  async function send() {
    if (state !== "open" || !people.length) return
    setState("sending")
    setProblem("")
    setOpen(false)
    const answer = await attempt(() => onInvite(people) as never, words.failed)
    if (!answer.ok) {
      setProblem(answer.message)
      return setState("open")
    }
    const back = Array.isArray(answer.value) ? (answer.value as string[]) : []
    /* They bow one after another. */
    people.filter((p) => !back.includes(p)).forEach((email, n) => play(faces.current.get(email), [{ transform: "none" }, { transform: "translateY(-9px)" }, { transform: "none" }], { duration: 420, delay: n * 60 }))
    setLost(back)
    if (back.length) {
      setProblem(words.bounced(back.join(", ")))
      setPeople(back)
      return setState("open")
    }
    setState("sent")
  }

  function restart() {
    setPeople([])
    setLost([])
    setState("open")
    requestAnimationFrame(() => field.current?.focus())
  }

  const step = open && state === "open" ? 32 : Math.max(12, 30 - Math.max(0, people.length - 4) * 4)
  const room = people.length ? 34 + (people.length - 1) * step + 10 : 0

  return (
    <div data-slot="invite-people" className={cn("flex w-full max-w-[336px] flex-col items-center gap-3", className)} {...props}>
      <form
        ref={bar}
        onSubmit={(event) => {
          event.preventDefault()
          if (text.trim()) add()
          else void send()
        }}
        onClick={(event) => event.target === event.currentTarget && field.current?.focus()}
        className={cn(panel, "relative flex h-[54px] w-full items-center rounded-full p-[7px] transition-shadow focus-within:shadow-[0_0_0_2px_var(--brand)] has-[button:focus-visible]:shadow-none")}
      >
        <ul onPointerEnter={() => setOpen(true)} onPointerLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} className="relative h-[38px] shrink-0 transition-[width] duration-[420ms] ease-spring motion-reduce:transition-none" style={{ width: room }}>
          {people.map((email, n) => (
            <li key={email} className="absolute top-0 left-0 transition-transform duration-[420ms] ease-spring motion-reduce:transition-none" style={{ transform: `translateX(${n * step}px)`, zIndex: people.length - n }}>
              <button
                ref={(node) => void (node ? faces.current.set(email, node) : faces.current.delete(email))}
                type="button"
                title={email}
                aria-label={words.remove(email)}
                aria-disabled={state !== "open" || undefined}
                onClick={() => state === "open" && (setPeople(people.filter((p) => p !== email)), setLost(lost.filter((p) => p !== email)), setProblem(""))}
                className="block rounded-full focus-ring"
              >
                <Face person={{ name: nameOf(email), src: pictureOf?.(email) }} size={38} className={cn("ring-[3px] transition-shadow", lost.includes(email) ? "ring-danger" : "ring-surface dark:ring-[color-mix(in_srgb,var(--fill),var(--surface)_35%)]")} />
              </button>
            </li>
          ))}
        </ul>
        <input
          ref={field}
          type="text"
          inputMode="email"
          autoComplete="off"
          aria-label={words.field}
          placeholder={state === "open" ? (people.length ? "" : words.field) : ""}
          value={text}
          readOnly={state !== "open"}
          onChange={(event) => {
            setText(event.target.value)
            setProblem("")
          }}
          onKeyDown={(event) => {
            if ((event.key === "," || event.key === ";") && text) {
              event.preventDefault()
              add()
            } else if (event.key === "Backspace" && !text && people.length && state === "open") setPeople(people.slice(0, -1))
          }}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-[14px] outline-none placeholder:text-ink-3"
        />
        <button
          type={state === "sent" ? "button" : "submit"}
          onClick={() => state === "sent" && restart()}
          aria-label={text.trim() ? words.add : undefined}
          aria-disabled={(!people.length && !text.trim()) || state === "sending" || undefined}
          className={cn("flex h-10 min-w-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-[14px] font-medium transition-[background-color,color,scale] duration-300 focus-ring active:scale-95", state === "sent" ? "bg-ok/16 text-ok-ink" : "bg-ink text-page aria-disabled:opacity-30")}
        >
          <Swap id={state === "sending" ? "sending" : state === "sent" ? "sent" : text.trim() || !people.length ? "add" : `n${people.length}`}>
            {state === "sending" ? (
              <span className="px-3">
                <Spinner />
              </span>
            ) : state === "sent" ? (
              <span className="flex items-center gap-1.5 px-3.5">
                <CheckIcon play="mount" className="size-4" />
                {words.sent(people.length)}
              </span>
            ) : text.trim() || !people.length ? (
              <span className="px-3">
                <ArrowUpIcon className="size-4" />
              </span>
            ) : (
              <span className="px-4 tabular-nums">{words.send(people.length)}</span>
            )}
          </Swap>
        </button>
      </form>
      <Problem>{problem}</Problem>
      <Said>{state === "sent" ? words.sent(people.length) : ""}</Said>
    </div>
  )
}
