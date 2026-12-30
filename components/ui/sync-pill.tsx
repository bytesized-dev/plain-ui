"use client"

import * as React from "react"

import { CheckIcon } from "@/components/icons/check"
import { CloudAlertIcon } from "@/components/icons/cloud-alert"
import { Spinner } from "@/components/ui/spinner"
import { type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"

import { play, Problem, Roll, Said, Swap, useSave } from "@/lib/motion-parts"

/*
 * Job: keep working without a connection, and trust that nothing is lost. The
 * pill counts what waits, opens to show it, and lets each change go when the
 * line is back. Then it is a tick, and then it is gone.
 */

export type SyncChange = { id: string; name: string; what: string; picture?: string }
export type SyncPillLabels = { offline: string; waiting: (n: number) => string; sending: string; done: string; open: string; failed: string }

const LABELS: SyncPillLabels = { offline: "Offline", waiting: (n) => (n === 1 ? "change waits" : "changes wait"), sending: "Syncing", done: "All saved", open: "Show the changes that wait", failed: "One did not go through. It is still here." }

type Props = Omit<React.ComponentProps<"div">, "children"> & {
  online: boolean
  changes: SyncChange[]
  /** Sends one change. They go one after another. */
  onSend: (id: string) => SaveAnswer | Promise<SaveAnswer>
  /** Everything was sent and the pill has left. */
  onDone?: () => void
  labels?: Partial<SyncPillLabels>
}

export function SyncPill({ online, changes, onSend, onDone, labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [open, setOpen] = React.useState(false)
  const [sent, setSent] = React.useState<string[]>([])
  const { problem, save, setProblem } = useSave()
  const rows = React.useRef(new Map<string, HTMLLIElement>())
  const calls = React.useRef({ onSend, onDone })
  const flying = React.useRef("")
  const id = React.useId()
  React.useEffect(() => {
    calls.current = { onSend, onDone }
  })

  const wait = changes.filter((one) => !sent.includes(one.id))
  const next = online && !problem ? wait[0]?.id : undefined
  const done = online && !wait.length
  const state = !online ? "offline" : done ? "done" : "sending"
  const hidden = !changes.length && online

  React.useEffect(() => {
    if (!next || flying.current === next) return
    flying.current = next
    void save(() => calls.current.onSend(next), words.failed).then((ok) => {
      flying.current = ""
      if (!ok) return
      const gone = play(rows.current.get(next), [{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(-14px)", filter: "blur(4px)" }], { duration: 220, fill: "forwards" })
      const leave = () => setSent((all) => [...all, next])
      if (gone) gone.onfinish = leave
      else leave()
    })
  }, [next, save, words.failed])

  React.useEffect(() => {
    if (!done || hidden) return
    const timer = setTimeout(() => {
      setOpen(false)
      calls.current.onDone?.()
      setSent([])
    }, 1500)
    return () => clearTimeout(timer)
  }, [done, hidden])
  /* The line went away, so the next try starts clean. */
  const [was, setWas] = React.useState(online)
  if (was !== online) {
    setWas(online)
    setProblem("")
  }

  const wide = open && wait.length > 0

  return (
    <div data-slot="sync-pill" inert={hidden} className={cn("flex w-full flex-col items-center gap-2 transition-[opacity,scale,filter] duration-300 ease-plain motion-reduce:transition-none", hidden && "scale-90 opacity-0 blur-[6px]", className)} {...props}>
      <div className="overflow-hidden bg-ink text-[14px] text-page shadow-[0_12px_32px_-12px_rgb(0_0_0/0.5)] transition-[width,border-radius] duration-[460ms] ease-spring motion-reduce:transition-none" style={{ width: wide ? 296 : state === "offline" ? 214 : state === "sending" ? 146 : 124, borderRadius: wide ? 26 : 22 }}>
        <button type="button" aria-expanded={wide} aria-controls={id} aria-label={words.open} onClick={() => setOpen(!open)} disabled={!wait.length} className="flex h-11 w-full items-center gap-2.5 px-3.5 font-medium outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--brand)]" style={{ borderRadius: 22 }}>
          <span className="relative flex size-5 shrink-0 items-center justify-center">
            <Swap id={state} from={0}>
              {state === "offline" ? <CloudAlertIcon className="size-5" /> : state === "done" ? <CheckIcon play="mount" className="size-5" /> : <Spinner className="size-4" />}
            </Swap>
          </span>
          <Swap id={state === "offline" ? `o${wait.length > 1}` : state}>
            {state === "offline" ? (
              <span className="flex items-baseline gap-1.5">
                {words.offline}
                <span className="flex items-baseline gap-1 opacity-60">
                  <Roll>{String(wait.length)}</Roll> {words.waiting(wait.length)}
                </span>
              </span>
            ) : state === "done" ? (
              words.done
            ) : (
              <span className="flex items-baseline gap-1.5">
                {words.sending}
                <span className="opacity-60">
                  <Roll>{String(wait.length)}</Roll>
                </span>
              </span>
            )}
          </Swap>
        </button>
        <div id={id} inert={!wide} className="grid transition-[grid-template-rows,opacity] duration-[460ms] ease-spring motion-reduce:transition-none" style={{ gridTemplateRows: wide ? "1fr" : "0fr", opacity: wide ? 1 : 0 }}>
          <div className="min-h-0 overflow-hidden">
            <ul className="w-[296px] px-2 pb-2">
              {changes.map((one, n) => {
                const gone = sent.includes(one.id)
                return (
                  <li key={one.id} ref={(node) => void (node ? rows.current.set(one.id, node) : rows.current.delete(one.id))} className="grid transition-[grid-template-rows] duration-300 ease-plain motion-reduce:transition-none" style={{ gridTemplateRows: gone ? "0fr" : "1fr" }}>
                    <div className="min-h-0 overflow-hidden">
                      <div className="flex h-12 items-center gap-3 px-1.5 transition-[opacity,translate] duration-300 ease-plain motion-reduce:transition-none" style={{ opacity: wide ? 1 : 0, translate: wide ? "0 0" : "0 8px", transitionDelay: wide ? `${60 + n * 40}ms` : "0ms" }}>
                        {one.picture && <img src={one.picture} alt="" className="size-9 rounded-[10px] object-cover" />}
                        <span className="min-w-0 flex-1 leading-tight">
                          <span className="block truncate text-[13px] font-medium">{one.name}</span>
                          <span className="block truncate text-[12px] opacity-60">{one.what}</span>
                        </span>
                        {one.id === next && <Spinner className="me-1 size-4 opacity-60" />}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
      <Problem>{problem}</Problem>
      <Said>{hidden ? "" : done ? words.done : online ? "" : `${words.offline}, ${wait.length} ${words.waiting(wait.length)}`}</Said>
    </div>
  )
}
