"use client"

import * as React from "react"

import { problemIn } from "@/lib/block-hooks"
import { cn } from "@/lib/utils"
import { UploadIcon } from "@/components/icons/upload"
import { parleyLook } from "@/components/parley/look"
import { lostBox, PARLEY_ART, ParleyArt } from "@/components/parley/ui/art"
import { FieldError } from "@/components/ui/field"
import { PopoverContent } from "@/components/ui/popover"
import { Spinner } from "@/components/ui/spinner"

type ParleyUpload = (file: File) => Promise<{ src: string } | { error: string }>
const WIDEST = 1200

/** A photo from a phone as a JPEG of 1200 pixels at most. It keeps the page of a form light, and leaves out where it was taken. */
async function smaller(file: File) {
  const address = URL.createObjectURL(file)
  try {
    const picture = new Image()
    picture.src = address
    await picture.decode()
    const part = Math.min(1, WIDEST / Math.max(picture.naturalWidth, picture.naturalHeight, 1))
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(picture.naturalWidth * part))
    canvas.height = Math.max(1, Math.round(picture.naturalHeight * part))
    const paint = canvas.getContext("2d")!
    paint.fillStyle = "white"
    paint.fillRect(0, 0, canvas.width, canvas.height)
    paint.drawImage(picture, 0, 0, canvas.width, canvas.height)
    const jpeg = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.75))
    return jpeg && new File([jpeg], `${file.name.replace(/\.\w+$/, "")}.jpg`, { type: "image/jpeg" })
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(address)
  }
}

/** What a button in a Popover opens to pick a picture: a file of your own, one of the pictures that are there, or an address. */
function ParleyPictures({ value, onValueChange, onUpload }: { value?: string; onValueChange: (picture: string) => void; /** Keeps the picture, and answers its address. Without it there is no button for a file. */ onUpload?: ParleyUpload }) {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState("")
  const id = React.useId()
  /* It can close, or change, while a picture is on its way. */
  const latest = React.useRef<typeof onValueChange>(null)
  React.useEffect(() => {
    latest.current = onValueChange
    return () => void (latest.current = null)
  })

  async function send(file?: File) {
    if (!file || !onUpload || pending) return
    if (!file.type.startsWith("image/")) return setError("Pick a picture, such as a JPEG or a PNG.")
    setError("")
    setPending(true)
    const small = await smaller(file)
    const answer = small ? await onUpload(small).catch(() => ({ error: "It did not arrive. Try again." })) : { error: "This picture can't be read. Try another one." }
    if (!latest.current) return
    setPending(false)
    if ("error" in answer) return setError(problemIn(answer) || "It did not arrive. Try again.")
    latest.current(answer.src)
  }

  return (
    <PopoverContent aria-label="Pick a picture" align="start" className={cn(parleyLook, "grid w-72 gap-3 rounded-[14px] p-3")}>
      {onUpload && (
        <span
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => (event.preventDefault(), void send(event.dataTransfer.files[0]))}
          className="relative flex h-(--control) items-center justify-center gap-2 rounded-[11px] border border-line-strong bg-surface px-4 text-[14px] font-medium hover:bg-hover has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus) [&_svg]:size-4"
        >
          {pending ? <Spinner className="size-4" /> : <UploadIcon />}
          {pending ? "On its way" : "Upload a picture"}
          <input
            type="file"
            accept="image/*"
            aria-label="Upload a picture"
            aria-describedby={error ? `${id}-error` : undefined}
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={(event) => {
              void send(event.target.files?.[0])
              event.target.value = ""
            }}
          />
        </span>
      )}
      <FieldError id={`${id}-error`}>{error}</FieldError>
      <div role="group" aria-label="Pictures" className="grid grid-cols-4 gap-2">
        {PARLEY_ART.map(({ id: photo, label }) => (
          <button key={photo} type="button" aria-label={label} aria-pressed={value === photo} onClick={() => onValueChange(photo)} className={cn("aspect-square cursor-pointer overflow-hidden rounded-[10px] focus-ring aria-pressed:shadow-[0_0_0_2px_var(--surface),0_0_0_4px_var(--brand)]", lostBox)}>
            <ParleyArt src={photo} />
          </button>
        ))}
      </div>
      <label className="grid gap-1.5 text-[13px] font-medium">
        {onUpload ? "Or the address of a picture" : "The address of a picture"}
        <input type="url" defaultValue={/^https?:/.test(value ?? "") ? value : ""} placeholder="https://" onChange={(event) => /^https?:\/\/\S+\.\S+/.test(event.target.value) && onValueChange(event.target.value)} className="h-(--control) rounded-lg border border-line-field bg-field px-3 text-[16px] font-normal outline-none focus-ring md:text-[14px]" />
      </label>
    </PopoverContent>
  )
}

export { ParleyPictures, type ParleyUpload }
