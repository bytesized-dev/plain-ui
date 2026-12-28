"use client"

import * as React from "react"

import type { FormFile } from "@/lib/form-model"
import { put, type FormWords } from "@/lib/form-words"
import { cn } from "@/lib/utils"
import { MicIcon } from "@/components/icons/mic"
import { RotateCcwIcon } from "@/components/icons/rotate-ccw"
import { SquareIcon } from "@/components/icons/square"
import { VideoIcon } from "@/components/icons/video"
import { Spinner } from "@/components/ui/spinner"

const LIMIT = 10 * 1024 * 1024
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.max(0, seconds) % 60).padStart(2, "0")}`
const typeFor = (kind: "voice" | "video") => (kind === "video" ? ["video/mp4", "video/webm"] : ["audio/mp4", "audio/webm"]).find((type) => MediaRecorder.isTypeSupported(type))
const button =
  "inline-flex min-h-12 w-fit cursor-pointer items-center justify-center gap-2.5 rounded-(--corner) border border-line-field bg-page px-5 text-[16px] font-semibold text-brand hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus) aria-disabled:opacity-70 [&_svg]:size-5"

/** What someone recorded. When it does not play any more, it shows its name. */
function ParleyRecording({ file, video, label, className }: { file: FormFile; video?: boolean; label: string; className?: string }) {
  const [broken, setBroken] = React.useState(false)
  if (!file.url || broken) return <span className="block truncate">{file.name}</span>
  /* What a person says in their own recording has no captions. */
  return video ? (
    <video controls playsInline src={file.url} aria-label={label} onError={() => setBroken(true)} className={cn("aspect-video w-full rounded-(--corner,12px) bg-black", className)} />
  ) : (
    <audio controls src={file.url} aria-label={label} onError={() => setBroken(true)} className={cn("w-full", className)} />
  )
}

/** Records a voice or a video in the page, plays it back, and sends it on. A file works too, for a browser without a microphone. */
function ParleyRecorder({ kind, max = 60, value, onValueChange, onFile, onHold, words, labelledBy, describedBy }: { kind: "voice" | "video"; /** The most seconds. It stops by itself then. */ max?: number; value?: FormFile[]; onValueChange: (files?: FormFile[]) => void; /** Sends it, and answers where it is. Without it, it only stays in this page. */ onFile?: (file: File) => Promise<FormFile | { error: string }>; /** True while it records or sends, so the form waits. */ onHold?: (hold: boolean) => void; words: FormWords; labelledBy?: string; describedBy?: string }) {
  const [state, setState] = React.useState<"idle" | "asking" | "recording" | "sending">("idle")
  const [left, setLeft] = React.useState(max)
  const [problem, setProblem] = React.useState("")
  const [mine, setMine] = React.useState<string>()
  const live = React.useRef<{ recorder: MediaRecorder; stream: MediaStream }>(undefined)
  const screen = React.useRef<HTMLVideoElement>(null)
  const main = React.useRef<HTMLButtonElement>(null)
  const here = React.useRef(true)
  const video = kind === "video"
  const file = value?.[0]

  React.useEffect(() => {
    here.current = true
    return () => {
      /* Left on the way: the light of the camera goes out, and nothing is sent. */
      here.current = false
      live.current?.stream.getTracks().forEach((track) => track.stop())
      onHold?.(false)
    }
  }, [onHold])
  React.useEffect(() => () => void (mine && URL.revokeObjectURL(mine)), [mine])
  React.useEffect(() => {
    if (state !== "recording") return
    if (screen.current) screen.current.srcObject = live.current!.stream
    const until = Date.now() + max * 1000
    const timer = setInterval(() => {
      const now = Math.ceil((until - Date.now()) / 1000)
      setLeft(Math.max(0, now))
      if (now <= 0) stop()
    }, 250)
    return () => clearInterval(timer)
  }, [state, max])

  function turn(next: typeof state) {
    setState(next)
    onHold?.(next !== "idle")
  }
  function stop() {
    if (live.current?.recorder.state === "recording") live.current.recorder.stop()
  }

  async function start() {
    if (state !== "idle") return
    setProblem("")
    turn("asking")
    let stream: MediaStream | undefined
    let recorder: MediaRecorder
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true, ...(video && { video: { width: { ideal: 640 }, facingMode: "user" } }) })
      if (!here.current) return stream.getTracks().forEach((track) => track.stop())
      /* About a megabyte for ten seconds of video, so the whole of it stays under the limit. */
      recorder = new MediaRecorder(stream, { mimeType: typeFor(kind), audioBitsPerSecond: 64_000, ...(video && { videoBitsPerSecond: 800_000 }) })
    } catch {
      stream?.getTracks().forEach((track) => track.stop())
      if (!here.current) return
      setProblem(video ? words.noCamera : words.noMic)
      return turn("idle")
    }
    const parts: Blob[] = []
    recorder.ondataavailable = (event) => event.data.size && parts.push(event.data)
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop())
      live.current = undefined
      if (!here.current) return
      const type = recorder.mimeType.split(";")[0]
      void send(new File(parts, `${kind}.${type.endsWith("mp4") ? (video ? "mp4" : "m4a") : "webm"}`, { type }))
    }
    live.current = { recorder, stream }
    setLeft(max)
    recorder.start()
    turn("recording")
  }

  async function send(made?: File) {
    if (!made) return
    setProblem("")
    if (made.size > LIMIT) {
      setProblem(words.tooBig)
      return turn("idle")
    }
    turn("sending")
    const url = URL.createObjectURL(made)
    const sent = onFile ? await onFile(made).catch(() => ({ error: words.notSent })) : { name: made.name, size: made.size, url }
    if (!here.current) return URL.revokeObjectURL(url)
    turn("idle")
    if ("error" in sent) {
      URL.revokeObjectURL(url)
      return setProblem(sent.error)
    }
    /* It plays from here, so nobody waits for the server to hear it. */
    setMine(url)
    onValueChange([sent])
  }

  const Icon = video ? VideoIcon : MicIcon
  return (
    <div role="group" aria-labelledby={labelledBy} aria-describedby={describedBy} className="grid max-w-xl justify-items-start gap-3">
      {state === "recording" && video && <video ref={screen} autoPlay muted playsInline aria-hidden className="aspect-video w-full -scale-x-100 rounded-(--corner) bg-black object-cover" />}
      {file && state === "idle" && <ParleyRecording key={mine ?? file.url} file={mine ? { ...file, url: mine } : file} video={video} label={words.yourRecording} />}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button ref={main} type="button" data-go aria-disabled={state === "asking" || state === "sending" || undefined} onClick={() => (state === "recording" ? stop() : void start())} className={cn(button, state === "recording" && "border-brand bg-brand text-brand-ink hover:bg-brand")}>
          {state === "asking" || state === "sending" ? <Spinner className="size-5" /> : state === "recording" ? <SquareIcon play="none" className="fill-current" /> : file ? <RotateCcwIcon play="none" /> : <Icon play="none" />}
          {state === "recording" ? words.stop : state === "sending" ? words.sending : file ? words.redo : words.record}
        </button>
        {state === "recording" && (
          <span className="flex items-center gap-2 text-[15px] tabular-nums">
            <span aria-hidden className="size-2.5 animate-pulse rounded-full bg-(--danger-ink) motion-reduce:animate-none" />
            {put(words.recording, { n: clock(left) })}
          </span>
        )}
      </div>
      {state === "idle" && (
        <label className="relative inline-flex min-h-10 cursor-pointer items-center rounded-(--corner) text-[15px] font-medium text-ink-2 underline underline-offset-4 has-focus-visible:outline-2 has-focus-visible:outline-(--focus)">
          <input type="file" accept={video ? "video/*" : "audio/*"} aria-label={words.orFile} onChange={(event) => (void send(event.target.files?.[0]), (event.target.value = ""))} className="absolute inset-0 size-full cursor-pointer opacity-0 [&::file-selector-button]:cursor-pointer" />
          {words.orFile}
        </label>
      )}
      <p role="alert" className="text-[14px] text-(--danger-ink) empty:hidden">{problem}</p>
    </div>
  )
}

export { ParleyRecorder, ParleyRecording }
