"use client"

import * as React from "react"

import { CheckIcon } from "@/components/icons/check"
import { RotateCwIcon } from "@/components/icons/rotate-cw"
import { XIcon } from "@/components/icons/x"
import { Button } from "@/components/ui/button"
import { attempt, newId, type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"

/*
 * Uploads as paper that goes into a folder. A file drops in from above, its
 * page fills as it uploads, and it slides down once it is safe. One that fails
 * stays standing out until it is tried again or taken away.
 */

export type TrayFile = { id: string; name: string; size: number }

type Row = TrayFile & { /** What the server calls it, for taking it away again. */ saved?: string; file?: File; part: number; state: "going" | "done" | "failed" | "gone"; why?: string }

const NONE: TrayFile[] = []
/** How many pages stand in the folder at once. The older ones are behind them. */
const PAGES = 5
/** How many files are sent at once. The others wait for their turn. */
const AT_ONCE = 3

export type UploadTrayLabels = {
  add: string
  /** On the empty folder, and while files are held over it. */
  empty: string
  drop: string
  release: string
  summary: (files: number, size: string) => string
  uploading: (done: number, files: number) => string
  progress: (percent: number, size: string) => string
  notArrived: (files: number) => string
  retry: (name: string) => string
  stop: (name: string) => string
  remove: (name: string) => string
  failed: string
  removeFailed: (name: string) => string
  tooLarge: (name: string, most: string) => string
  wrongType: (name: string) => string
  leftOut: (files: number) => string
}

const LABELS: UploadTrayLabels = {
  add: "Add files",
  empty: "Nothing here yet",
  drop: "Drop files here",
  release: "Let go to add",
  summary: (files, size) => `${files} ${files === 1 ? "file" : "files"}, ${size}`,
  uploading: (done, files) => `${done} of ${files} uploaded`,
  progress: (percent, size) => `${percent}% of ${size}`,
  notArrived: (files) => `${files} did not arrive`,
  retry: (name) => `Try ${name} again`,
  stop: (name) => `Stop ${name}`,
  remove: (name) => `Remove ${name}`,
  failed: "It did not arrive.",
  removeFailed: (name) => `${name} is still there. Try again.`,
  tooLarge: (name, most) => `${name} is over ${most}.`,
  wrongType: (name) => `${name} is of another kind.`,
  leftOut: (files) => `${files} files were left out. They are too large or of another kind.`,
}

type UploadTrayProps = Omit<React.ComponentProps<"section">, "title"> & {
  title?: string
  /** The files that are there already. */
  defaultFiles?: TrayFile[]
  accept?: string
  /** In bytes. */
  maxSize?: number
  /** Sends one file. Call `onProgress` with 0 to 1, and stop when `signal` says so. It answers `{ error }` when it did not work, and may answer the saved file: its `id` is the one `onRemove` gets. */
  onUpload: (file: File, tools: { signal: AbortSignal; onProgress: (part: number) => void }) => SaveAnswer | Promise<SaveAnswer>
  /** Takes away one that was uploaded. Without it those stay. */
  onRemove?: (file: TrayFile) => SaveAnswer | Promise<SaveAnswer>
  /** Its words, for another language. */
  labels?: Partial<UploadTrayLabels>
}

const sizeOf = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`)
const kindOf = (name: string) => (name.includes(".") ? name.split(".").pop()!.slice(0, 4).toUpperCase() : "FILE")

/* The same reading of `accept` as the file chooser. */
function accepts(file: File, accept = "") {
  const rules = accept.split(",").map((rule) => rule.trim().toLowerCase()).filter(Boolean)
  const type = file.type.toLowerCase()
  return !rules.length || rules.some((rule) => (rule === "*" || rule === "*/*" || (rule.startsWith(".") ? file.name.toLowerCase().endsWith(rule) : rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule)))
}

export function UploadTray({ title = "Files", defaultFiles = NONE, accept, maxSize, onUpload, onRemove, labels, onDragEnter, onDragOver, onDragLeave, onDrop, className, ...props }: UploadTrayProps) {
  const words = { ...LABELS, ...labels }
  const [rows, setRows] = React.useState<Row[]>(() => defaultFiles.map((file) => ({ ...file, part: 1, state: "done" })))
  const [over, setOver] = React.useState(false)
  const [problem, setProblem] = React.useState("")
  /* The ones on their way, and the ones that wait. */
  const stops = React.useRef(new Map<string, { stop: AbortController; file: File }>())
  const queue = React.useRef<{ id: string; file: File }[]>([])
  const input = React.useRef<HTMLInputElement>(null)
  const list = React.useRef<HTMLUListElement>(null)
  const adder = React.useRef<HTMLButtonElement>(null)
  const inside = React.useRef(0)
  const id = React.useId()
  const change = (id: string, next: Partial<Row>) => setRows((all) => all.map((row) => (row.id === id ? { ...row, ...next } : row)))

  /* A file can start long after it was added, so it asks for the callback of today. */
  const upload = React.useRef(onUpload)
  React.useEffect(() => {
    upload.current = onUpload
  })

  function send(id: string, file: File) {
    change(id, { part: 0, state: "going", why: undefined })
    queue.current.push({ id, file })
    next()
  }

  function next() {
    while (queue.current.length && stops.current.size < AT_ONCE) {
      const { id, file } = queue.current.shift()!
      void start(id, file)
    }
  }

  async function start(id: string, file: File) {
    const stop = new AbortController()
    stops.current.set(id, { stop, file })
    change(id, { part: 0 })
    const answer = await attempt(
      () => upload.current(file, { signal: stop.signal, onProgress: (part) => !stop.signal.aborted && change(id, { part: Math.max(0, Math.min(1, part)) }) }),
      words.failed
    )
    if (stop.signal.aborted) return
    stops.current.delete(id)
    next()
    if (!answer.ok) return change(id, { state: "failed", why: answer.message })
    const saved = (answer.value as { id?: unknown } | null | undefined)?.id
    change(id, { part: 1, state: "done", saved: typeof saved === "string" || typeof saved === "number" ? String(saved) : undefined })
  }

  /* An app may only hide this when someone goes to another page. What was cut off then is sent again when they come back. */
  React.useEffect(() => {
    const all = stops.current
    next()
    return () => {
      all.forEach(({ stop }) => stop.abort())
      queue.current.unshift(...[...all].map(([id, { file }]) => ({ id, file })))
      all.clear()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function add(files: File[]) {
    const wrong = files.filter((file) => !accepts(file, accept) || (maxSize && file.size > maxSize))
    const good = files.filter((file) => !wrong.includes(file))
    setProblem(
      wrong.length > 1 ? words.leftOut(wrong.length) : wrong[0] ? (accepts(wrong[0], accept) ? words.tooLarge(wrong[0].name, sizeOf(maxSize ?? 0)) : words.wrongType(wrong[0].name)) : ""
    )
    const fresh = good.map((file): Row & { file: File } => ({ id: newId("file"), name: file.name, size: file.size, file, part: 0, state: "going" }))
    setRows((all) => [...all, ...fresh])
    fresh.forEach((row) => send(row.id, row.file))
  }

  async function remove(row: Row) {
    /* The button goes away with its row, so the focus moves to the one after it. */
    const line = list.current?.querySelector(`[data-row="${row.id}"]`)
    if (line?.contains(document.activeElement)) {
      const lines = [...(list.current?.children ?? [])].filter((one) => one === line || !one.hasAttribute("inert"))
      const near = lines[lines.indexOf(line) + 1] ?? lines[lines.indexOf(line) - 1]
      ;(near?.querySelector<HTMLElement>("button:last-of-type") ?? adder.current)?.focus({ preventScroll: true })
    }
    stops.current.get(row.id)?.stop.abort()
    stops.current.delete(row.id)
    queue.current = queue.current.filter((one) => one.id !== row.id)
    next()
    setProblem("")
    change(row.id, { state: "gone" })
    if (row.state === "done") {
      const answer = await attempt(() => onRemove?.({ id: row.saved ?? row.id, name: row.name, size: row.size }), words.removeFailed(row.name))
      if (!answer.ok) {
        change(row.id, { state: "done" })
        return setProblem(answer.message)
      }
    }
    setTimeout(() => setRows((all) => all.filter((one) => one.id !== row.id || one.state !== "gone")), 320)
  }

  const here = rows.filter((row) => row.state !== "gone")
  const going = here.filter((row) => row.state === "going").length
  const failed = here.filter((row) => row.state === "failed").length
  const says = going ? words.uploading(here.length - going - failed, here.length) : failed ? words.notArrived(failed) : here.length ? words.summary(here.length, sizeOf(here.reduce((sum, row) => sum + row.size, 0))) : words.empty

  return (
    <section
      data-slot="upload-tray"
      aria-labelledby={`${id}-title`}
      onDragEnter={(event) => {
        onDragEnter?.(event)
        if (!event.dataTransfer.types.includes("Files")) return
        inside.current += 1
        setOver(true)
      }}
      onDragOver={(event) => {
        onDragOver?.(event)
        if (event.dataTransfer.types.includes("Files")) event.preventDefault()
      }}
      onDragLeave={(event) => {
        onDragLeave?.(event)
        inside.current = Math.max(0, inside.current - 1)
        if (!inside.current) setOver(false)
      }}
      onDrop={(event) => {
        onDrop?.(event)
        inside.current = 0
        setOver(false)
        if (event.defaultPrevented || !event.dataTransfer.types.includes("Files")) return
        event.preventDefault()
        add([...event.dataTransfer.files])
      }}
      className={cn("w-full max-w-[360px] rounded-[26px] border border-line bg-surface p-2 text-[length:var(--fs-ui)] text-ink shadow-(--elev-card)", className)}
      {...props}
    >
      <Folder words={words} rows={rows} open={over || going > 0} over={over} onPress={() => input.current?.click()} />
      <div className="px-3 pt-4 pb-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 id={`${id}-title`} className="truncate font-medium">
              {title}
            </h3>
            <p role="status" className="mt-0.5 text-[13px] text-ink-2 tabular-nums">
              {says}
            </p>
          </div>
          <Button ref={adder} type="button" size="md" onClick={() => input.current?.click()}>
            {words.add}
          </Button>
          <input
            ref={input}
            type="file"
            multiple
            accept={accept}
            tabIndex={-1}
            aria-hidden
            className="sr-only"
            onChange={(event) => {
              add([...(event.target.files ?? [])])
              event.target.value = ""
            }}
          />
        </div>
        {/* This room is there from the start, so nothing around the card moves when files come and go. */}
        <div className="mt-3 flex h-[132px] flex-col">
          {rows.length > 0 && (
            <ul ref={list} role="list" className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 [scrollbar-width:thin]">
              {rows.toReversed().map((row) => (
                <li
                  key={row.id}
                  data-row={row.id}
                  inert={row.state === "gone"}
                  className={cn(
                    "grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-(--motion-slow) ease-plain motion-reduce:transition-none starting:grid-rows-[0fr] starting:opacity-0",
                    row.state === "gone" && "grid-rows-[0fr] opacity-0"
                  )}
                >
                  <div className="flex min-h-0 items-center gap-3 overflow-hidden">
                    <div className="min-w-0 flex-1 py-1.5">
                      <p className="truncate">{row.name}</p>
                      <p className={cn("truncate text-[13px] tabular-nums", row.state === "failed" ? "text-danger-ink" : "text-ink-2")}>
                        {row.state === "going" ? words.progress(Math.round(row.part * 100), sizeOf(row.size)) : row.state === "failed" ? row.why : sizeOf(row.size)}
                      </p>
                    </div>
                    {row.state === "done" && <CheckIcon play="mount" className="size-4 shrink-0 text-ok-ink" />}
                    {row.state === "failed" && row.file && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={words.retry(row.name)}
                        onClick={(event) => {
                          /* This button goes away, so the focus moves to Stop beside it. */
                          if (event.currentTarget === document.activeElement) (event.currentTarget.nextElementSibling as HTMLElement | null)?.focus({ preventScroll: true })
                          send(row.id, row.file!)
                        }}
                      >
                        <RotateCwIcon />
                      </Button>
                    )}
                    {(row.state !== "done" || onRemove) && (
                      <Button type="button" variant="ghost" size="icon-sm" className="me-0.5" aria-label={(row.state === "going" ? words.stop : words.remove)(row.name)} onClick={() => remove(row)}>
                        <XIcon />
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p role="status" className={cn("shrink-0 text-[13px] break-words text-danger-ink", problem && "pt-2")}>
            {problem}
          </p>
        </div>
      </div>
    </section>
  )
}

/** The folder with its pages. For the eye only: the list under it says the same in words. */
function Folder({ words, rows, open, over, onPress }: { words: UploadTrayLabels; rows: Row[]; open: boolean; over: boolean; onPress: () => void }) {
  const here = rows.filter((row) => row.state !== "gone")
  const shown = here.slice(-PAGES)
  const place = (row: Row) => {
    const n = shown.indexOf(row)
    /* One that was taken away leaves upwards, from the middle. */
    const at = n < 0 ? 0 : n - (shown.length - 1) / 2
    return { at, hidden: n < 0 && row.state !== "gone" }
  }
  return (
    <div aria-hidden onClick={onPress} className="group/folder relative h-[212px] cursor-pointer overflow-hidden rounded-[18px] bg-fill perspective-[900px] select-none">
      <div className={cn("absolute bottom-7 left-1/2 h-[112px] w-[212px] -translate-x-1/2 transition-[translate] duration-(--motion-slow) ease-spring motion-reduce:transition-none", over && "translate-y-1.5")}>
        {/* The back, with its tab. */}
        <span className="absolute -top-[13px] left-0 h-8 w-[84px] rounded-t-[12px] bg-[color-mix(in_srgb,var(--brand),black_26%)]" />
        <span className="absolute inset-0 rounded-[14px] rounded-tl-none bg-[color-mix(in_srgb,var(--brand),black_26%)]" />
        {rows.slice(-2 * PAGES).map((row) => {
          const { at, hidden } = place(row)
          const up = row.state === "gone" ? -190 : hidden ? 8 : row.state === "done" ? -22 : row.state === "failed" ? -62 : -52 - row.part * 6
          const turn = row.state === "failed" ? at * 4 + 6 : at * 4
          return (
            <span
              key={row.id}
              className="absolute bottom-2 left-1/2 -ml-[41px] block h-[104px] w-[82px] origin-bottom transition-[transform,opacity] duration-[620ms] ease-spring motion-reduce:transition-none starting:[transform:translate(0,-230px)_rotate(-14deg)]!"
              style={{ transform: `translate(${at * Math.min(30, 96 / Math.max(1, shown.length - 1))}px, ${up + Math.abs(at) * 3}px) rotate(${turn}deg)`, opacity: row.state === "gone" ? 0 : 1 }}
            >
              <Page row={row} />
            </span>
          )
        })}
        {/* The front. It leans towards you when something goes in. */}
        <span
          className={cn(
            "absolute inset-x-0 bottom-0 flex h-[84px] origin-bottom items-end rounded-[14px] bg-brand px-3.5 pb-3 text-[13px] font-medium text-brand-ink shadow-[0_-1px_0_rgb(255_255_255/0.22)_inset,0_1px_0_rgb(255_255_255/0.28)_inset,0_-6px_14px_-6px_rgb(0_0_0/0.35)] transition-transform duration-[520ms] ease-spring motion-reduce:transition-none",
            over ? "[transform:rotateX(-44deg)]" : open ? "[transform:rotateX(-26deg)]" : "[transform:rotateX(-8deg)] group-hover/folder:[transform:rotateX(-17deg)]"
          )}
        >
          {over ? words.release : here.length ? here.length : words.drop}
        </span>
      </div>
    </div>
  )
}

const LINES = [92, 78, 86, 64, 88, 72, 50]

function Page({ row }: { row: Row }) {
  const lines = (className: string) => (
    <span className="absolute inset-x-2.5 top-7 flex flex-col gap-[6px]">
      {LINES.map((width, n) => (
        <span key={n} className={cn("h-[3px] rounded-full", className)} style={{ width: `${width}%` }} />
      ))}
    </span>
  )
  return (
    /* Paper is white in dark mode too. */
    <span className="light absolute inset-0 overflow-hidden rounded-[8px] bg-surface shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_4px_10px_-4px_rgb(0_0_0/0.3)]">
      <span className={cn("absolute top-2.5 left-2.5 text-[9px] leading-none font-semibold tracking-wide", row.state === "failed" ? "text-danger-ink" : "text-ink-2")}>{kindOf(row.name)}</span>
      {lines("bg-fill")}
      {/* The page is written as it uploads. */}
      <span className="absolute inset-0 transition-[clip-path] duration-300 ease-linear motion-reduce:transition-none" style={{ clipPath: `inset(0 0 ${((1 - row.part) * 78).toFixed(1)}% 0)` }}>
        {lines(row.state === "failed" ? "bg-danger" : "bg-ink-3")}
      </span>
    </span>
  )
}
