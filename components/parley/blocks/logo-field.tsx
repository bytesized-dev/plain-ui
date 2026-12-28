"use client"

import * as React from "react"

import { problemIn } from "@/lib/block-hooks"
import { coloursIn } from "@/lib/form-kit"
import type { FormLogo } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { UploadIcon } from "@/components/icons/upload"
import { XIcon } from "@/components/icons/x"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyLogo } from "@/components/parley/ui/logo"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"

const LARGEST = 1024 * 1024

/** The colours of a picture, or none when the browser may not read it, such as one from another site. */
async function coloursOfPicture(src: string) {
  try {
    const picture = new Image()
    if (!src.startsWith("data:")) picture.crossOrigin = "anonymous"
    picture.src = src
    await picture.decode()
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 64
    const paint = canvas.getContext("2d", { willReadFrequently: true })!
    paint.drawImage(picture, 0, 0, 64, 64)
    return coloursIn(paint.getImageData(0, 0, 64, 64).data)
  } catch {
    return []
  }
}

/** An SVG as a PNG: mail programs draw no SVG, and one can hold a script. Any other picture stays as it is. */
async function withoutCode(file: File) {
  if (file.type !== "image/svg+xml") return file
  const address = URL.createObjectURL(file)
  try {
    const picture = new Image()
    picture.src = address
    await picture.decode()
    const canvas = document.createElement("canvas")
    canvas.height = 160
    canvas.width = Math.min(1200, Math.round(((picture.naturalWidth || 160) / (picture.naturalHeight || 160)) * 160))
    canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height)
    const png = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"))
    return png ? new File([png], file.name.replace(/\.svg$/i, ".png"), { type: "image/png" }) : file
  } catch {
    return file
  } finally {
    URL.revokeObjectURL(address)
  }
}

/** A logo: pick a file or drop it, and say what it says. Without `onUpload` it asks for an address. */
function ParleyLogoField({ value, onValueChange, onUpload, page, name = "", className }: { value?: FormLogo; onValueChange: (logo: FormLogo | undefined) => void; /** Keeps the picture, and answers its address. */ onUpload?: (file: File) => Promise<{ src: string } | { error: string }>; /** The colour it stands on, as #rrggbb. */ page?: string; /** What it says until someone writes it. */ name?: string; className?: string }) {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState("")
  const picker = React.useRef<HTMLInputElement>(null)
  const id = React.useId()
  /* A picture takes a moment. What changed meanwhile stays, and a field that is gone changes nothing. */
  const latest = React.useRef<{ value?: FormLogo; onValueChange: typeof onValueChange } | null>(null)
  React.useEffect(() => {
    latest.current = { value, onValueChange }
    return () => void (latest.current = null)
  })

  async function send(file?: File) {
    if (!file || !onUpload || pending) return
    if (!file.type.startsWith("image/")) return setError("Pick a picture, such as a PNG or an SVG.")
    if (file.size > LARGEST) return setError("This picture is over 1 MB. Pick a smaller one.")
    setError("")
    setPending(true)
    const answer = await onUpload(await withoutCode(file)).catch(() => ({ error: "It did not arrive. Try again." }))
    if (!latest.current) return
    setPending(false)
    if ("error" in answer) return setError(problemIn(answer) || "It did not arrive. Try again.")
    latest.current.onValueChange({ src: answer.src, alt: latest.current.value?.alt || name })
  }

  /* Only when it is whole, not with each letter. */
  function takeAddress(text: string) {
    const src = text.trim()
    if (src === (value?.src ?? "")) return
    if (src && !/^https?:\/\/\S+\.\S+$/.test(src)) return setError("Write an address that starts with https://.")
    setError("")
    onValueChange(src ? { src, alt: value?.alt || name } : undefined)
  }

  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-3", className)}>
      {value && (
        <span style={{ background: page }} className="grid min-h-20 place-items-center rounded-[10px] border border-line p-4">
          <ParleyLogo logo={value} />
        </span>
      )}
      {onUpload && (
        <div className="flex flex-wrap items-center gap-2">
          <span
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => (event.preventDefault(), void send(event.dataTransfer.files[0]))}
            className="relative inline-flex h-(--control) items-center gap-2 rounded-[11px] border border-line-strong bg-surface px-4 text-[14px] font-medium hover:bg-hover has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus) [&_svg]:size-4"
          >
            {pending ? <Spinner className="size-4" /> : <UploadIcon />}
            {pending ? "On its way" : value ? "Change it" : "Add a logo"}
            <input
              ref={picker}
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              aria-label={value ? "Pick another logo" : "Pick a logo"}
              aria-describedby={error ? `${id}-error` : undefined}
              className="absolute inset-0 cursor-pointer opacity-0"
              onChange={(event) => {
                void send(event.target.files?.[0])
                event.target.value = ""
              }}
            />
          </span>
          {value && (
            <ParleyButton
              kind="quiet"
              onClick={() => {
                onValueChange(undefined)
                picker.current?.focus()
              }}
            >
              <XIcon />
              Take it out
            </ParleyButton>
          )}
        </div>
      )}
      {!onUpload && (
        <label className="grid gap-1.5 text-[13px] text-ink-2">
          The address of your logo
          <Input type="url" placeholder="https://" defaultValue={value?.src} onBlur={({ target }) => takeAddress(target.value)} onKeyDown={(event) => event.key === "Enter" && (event.preventDefault(), takeAddress(event.currentTarget.value))} />
        </label>
      )}
      <FieldError id={`${id}-error`}>{error}</FieldError>
      {value && (
        <label className="grid gap-1.5 text-[13px] text-ink-2">
          What it says
          <Input value={value.alt} maxLength={80} placeholder="The name of your company" onChange={({ target }) => onValueChange({ ...value, alt: target.value })} />
        </label>
      )}
    </div>
  )
}

export { coloursOfPicture, ParleyLogoField }
