"use client"

import * as React from "react"
import { flushSync } from "react-dom"

import { ArrowUpIcon } from "@/components/icons/arrow-up"
import { PlusIcon } from "@/components/icons/plus"
import { Spinner } from "@/components/ui/spinner"
import { type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"

import { play, Problem, Said, useSave } from "@/lib/motion-parts"

/*
 * Job: make a new thing without leaving the page. The round button is the menu,
 * and the line you picked is the form. It is the same surface all the way, and
 * the plus turns to close it.
 */

export type QuickAddKind = { id: string; name: string; icon: React.ReactNode; placeholder: string }
export type QuickAddLabels = { open: string; close: string; save: string; added: (kind: string) => string; failed: string }
const LABELS: QuickAddLabels = { open: "Add something", close: "Close", save: "Save", added: (k) => `${k} added`, failed: "It was not saved. Your words are still here." }

type Props = Omit<React.ComponentProps<"div">, "children"> & {
  kinds: QuickAddKind[]
  onAdd: (kind: string, text: string) => SaveAnswer | Promise<SaveAnswer>
  labels?: Partial<QuickAddLabels>
}

const KNOB = 56
const LINE = 52

export function QuickAdd({ kinds, onAdd, labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [open, setOpen] = React.useState(false)
  const [kind, setKind] = React.useState<string | null>(null)
  const [text, setText] = React.useState("")
  const [said, setSaid] = React.useState("")
  const { busy, problem, save, setProblem } = useSave()
  const shell = React.useRef<HTMLDivElement>(null)
  const knob = React.useRef<HTMLButtonElement>(null)
  const field = React.useRef<HTMLTextAreaElement>(null)
  const list = React.useRef<HTMLUListElement>(null)
  const picked = kinds.find((one) => one.id === kind)
  const place = kinds.findIndex((one) => one.id === kind)

  const close = (focus = true) => {
    setOpen(false)
    setKind(null)
    setProblem("")
    if (focus) knob.current?.focus()
  }
  React.useEffect(() => {
    if (!open) return
    const out = (event: PointerEvent) => {
      if (!shell.current?.contains(event.target as Node)) {
        setOpen(false)
        setKind(null)
      }
    }
    document.addEventListener("pointerdown", out)
    return () => document.removeEventListener("pointerdown", out)
  }, [open])

  async function send() {
    if (!text.trim() || !picked || busy) return
    if (!(await save(() => onAdd(picked.id, text.trim()), words.failed))) return field.current?.focus()
    setSaid(words.added(picked.name))
    setText("")
    close()
    play(knob.current, [{ transform: "none" }, { transform: "scale(1.18)" }, { transform: "none" }], { duration: 420, delay: 180, easing: "ease-out" })
  }

  const width = !open ? KNOB : picked ? 304 : 212
  const height = !open ? KNOB : picked ? 172 : kinds.length * LINE + 16 + KNOB - 4

  return (
    <div data-slot="quick-add" className={cn("relative flex h-[248px] w-full max-w-[304px] flex-col items-end justify-end", className)} {...props}>
      <Problem className={problem ? "pb-2" : ""}>{problem}</Problem>
      <div
        ref={shell}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            event.stopPropagation()
            if (picked) {
              flushSync(() => setKind(null))
              list.current?.querySelectorAll("button")[place]?.focus()
            } else close()
          }
          if (!picked && open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
            event.preventDefault()
            const all = [...(list.current?.querySelectorAll("button") ?? [])]
            const now = all.indexOf(document.activeElement as HTMLButtonElement)
            all.at((now + (event.key === "ArrowDown" ? 1 : -1) + (now < 0 && event.key === "ArrowUp" ? 1 : 0)) % all.length)?.focus()
          }
        }}
        className={cn("relative overflow-hidden text-page shadow-[0_20px_40px_-16px_rgb(0_0_0/0.5)] transition-[width,height,border-radius] duration-[460ms] ease-spring motion-reduce:transition-none", "bg-ink")}
        style={{ width, height, borderRadius: open ? 30 : KNOB / 2 }}
      >
        <ul ref={list} inert={!open || Boolean(picked)} className="absolute right-0 bottom-[52px] w-[212px] p-2">
          {kinds.map((one, n) => {
            const me = one.id === kind
            /* The picked line goes up to be the head of the form. The others leave. */
            const top = 172 - 52 - 16 - kinds.length * LINE
            return (
              <li
                key={one.id}
                className="transition-[opacity,transform,filter] duration-[420ms] ease-plain motion-reduce:transition-none"
                style={{
                  height: LINE,
                  opacity: !open ? 0 : picked && !me ? 0 : 1,
                  filter: picked && !me ? "blur(4px)" : undefined,
                  transform: !open ? `translateY(${(kinds.length - n) * 14 + 12}px) scale(0.9)` : me ? `translate(-92px, ${-n * LINE - top}px)` : "none",
                  transitionDelay: open && !picked ? `${60 + (kinds.length - n) * 28}ms` : "0ms",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    flushSync(() => setKind(one.id))
                    field.current?.focus({ preventScroll: true })
                  }}
                  className="flex h-full w-full items-center gap-3 rounded-[22px] px-2 text-[15px] font-medium outline-none transition-colors hover:bg-page/8 focus-visible:bg-page/12"
                >
                  <span className="flex size-9 items-center justify-center rounded-full bg-page/12 [&_svg]:size-[18px]">
                    {one.icon}
                  </span>
                  {one.name}
                </button>
              </li>
            )
          })}
        </ul>

        <div inert={!picked} className={cn("absolute right-0 bottom-0 flex h-[112px] w-[304px] flex-col px-4 transition-opacity duration-300 motion-reduce:transition-none", picked ? "delay-100" : "opacity-0")}>
          <textarea
            ref={field}
            aria-label={picked?.name}
            placeholder={picked?.placeholder}
            value={text}
            readOnly={busy}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                void send()
              }
            }}
            className="h-full w-full resize-none bg-transparent pe-12 pb-2 text-[16px] leading-snug outline-none placeholder:text-page/45"
          />
        </div>

        <button
          type="button"
          inert={!picked || !text.trim()}
          aria-label={words.save}
          onClick={send}
          className={cn("absolute right-2.5 bottom-2.5 z-10 flex size-10 items-center justify-center rounded-full bg-brand text-brand-ink transition-[scale,opacity] duration-300 ease-spring focus-ring active:scale-90", picked && text.trim() ? "scale-100" : "scale-50 opacity-0")}
        >
          {busy ? <Spinner /> : <ArrowUpIcon className="size-5" />}
        </button>
        <button
          ref={knob}
          type="button"
          aria-expanded={open}
          aria-label={open ? words.close : words.open}
          onClick={() => {
            if (open) return close()
            /* At once, and not a frame later: by then a fast person has moved on, and the focus would jump back. */
            flushSync(() => {
              setOpen(true)
              setSaid("")
            })
            list.current?.querySelector("button")?.focus({ preventScroll: true })
          }}
          className="absolute right-0 flex items-center justify-center rounded-full outline-none transition-[bottom] duration-[460ms] ease-spring focus-visible:shadow-[inset_0_0_0_3px_var(--brand)] motion-reduce:transition-none"
          style={{ width: KNOB, height: KNOB, bottom: picked ? 172 - KNOB - 2 : 0 }}
        >
          <PlusIcon play="none" className={cn("size-6 transition-[rotate,scale] duration-[460ms] ease-spring motion-reduce:transition-none", open && "scale-85 rotate-[135deg]")} />
        </button>
      </div>
      <Said>{said}</Said>
    </div>
  )
}
