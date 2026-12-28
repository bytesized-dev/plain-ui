"use client"

import * as React from "react"

import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import { slugOf } from "@/lib/form-model"
import type { FormAddress } from "@/lib/form-share"
import { saveFile } from "@/lib/product-tools"
import { cn } from "@/lib/utils"
import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right"
import { DownloadIcon } from "@/components/icons/download"
import { PencilIcon } from "@/components/icons/pencil"
import { ParleySettingSelect } from "@/components/parley/blocks/settings"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { CopyButton } from "@/components/ui/copy-button"
import { FieldError } from "@/components/ui/field"
import { QrCode } from "@/components/ui/qr-code"

/** The link of a form: copy it, open it, change its end, or show it as a code to scan. */
function ParleyShareLink({
  link,
  slug,
  name,
  hidden = [],
  onSlug,
  openHref,
  locked = false,
  addresses = [],
  address,
  onAddress,
  addressesHref,
  onNavigate,
}: {
  /** The whole address. It ends with `slug`. */
  link: string
  slug: string
  /** The name of the form. The file of the code is called this too. */
  name: string
  /** Names the link can carry. Each gets a box to fill in, and the link goes with it. */
  hidden?: string[]
  /** Leave it out when the link can't be changed. */
  onSlug?: (slug: string) => SaveAnswer
  /** Where "Open it" goes, when that is not the link. */
  openHref?: string
  /** People need a password too. */
  locked?: boolean
  /** Web addresses of your own, to put the form on one of them. */
  addresses?: FormAddress[]
  /** The one it is on, by its id. */
  address?: string
  onAddress?: (id: string | undefined) => SaveAnswer
  /** Where an address is added. */
  addressesHref?: string
  onNavigate?: (href: string) => void
}) {
  const [editing, setEditing] = React.useState(false)
  const [next, setNext] = React.useState(slug)
  const [carry, setCarry] = React.useState<Record<string, string>>({})
  const ready = addresses.filter((one) => one.ready)
  const base = link.slice(0, link.length - slug.length)
  const filled = hidden.filter((one) => carry[one]?.trim())
  const more = filled.length ? `?${new URLSearchParams(filled.map((one) => [one, carry[one].trim()]))}` : ""
  const whole = link + more

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 rounded-(--card-radius) border border-line bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-5">
      <div className="grid min-w-0 gap-4">
        <div className="grid gap-1.5">
          <h2 className="text-[15px] font-semibold">The link</h2>
          <p className="text-ink-2">{locked ? "People need the password too. Send it with the link." : "Anyone who has it can answer. They don't need an account."}</p>
        </div>
        <div className="flex min-w-0 items-center gap-1 rounded-[11px] bg-fill p-1 ps-3.5">
          <p className="min-w-0 flex-1 truncate py-1.5" title={whole}>{whole.replace(/^https?:\/\//, "")}</p>
          {onSlug && (
            <ParleyIconButton label="Change the end of the link" size="sm" onClick={() => (setNext(slug), setEditing(true))}>
              <PencilIcon />
            </ParleyIconButton>
          )}
        </div>
        {hidden.length > 0 && (
          <fieldset className="grid gap-3">
            <legend className="text-[13px] text-ink-2">The link can carry something you already know. It is saved with the answer.</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {hidden.map((one) => (
                <ParleyField key={one} label={one} maxLength={200} value={carry[one] ?? ""} onChange={(event) => setCarry({ ...carry, [one]: event.target.value })} />
              ))}
            </div>
          </fieldset>
        )}
        {onAddress && (
          <div className="border-t border-line">
            <ParleySettingSelect
              title="Web address"
              hint={
                addressesHref && (
                  <a href={addressesHref} onClick={(event) => followLink(event, addressesHref, onNavigate)} className="rounded-[6px] underline underline-offset-4 focus-ring">
                    {addresses.length ? "Your addresses" : "Use an address of your own"}
                  </a>
                )
              }
              value={ready.some((one) => one.id === address) ? address! : "ours"}
              options={[{ value: "ours", label: "The usual one" }, ...ready.map((one) => ({ value: one.id, label: one.host }))]}
              onSave={(next) => onAddress(next === "ours" ? undefined : next)}
            />
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <CopyButton value={whole} variant="default" className="h-(--control) rounded-[11px] bg-ink px-4 text-[14px] font-medium text-page hover:bg-[color-mix(in_srgb,var(--ink),var(--page)_18%)]">
            Copy the link
          </CopyButton>
          <ParleyButton kind="outline" asChild>
            <a href={(openHref ?? link) + more} target="_blank" rel="noreferrer">
              Open it
              <ArrowUpRightIcon />
              <span className="sr-only">in a new tab</span>
            </a>
          </ParleyButton>
        </div>
      </div>
      <ParleyLinkCode link={whole} name={name} className="sm:grid sm:justify-items-center sm:gap-2" />
      <ParleyFormDialog
        open={editing}
        onOpenChange={setEditing}
        title="Change the end of the link"
        description="The old link stops working, also in emails and on pages where you put it."
        submit="Change it"
        onSubmit={() => {
          const wanted = slugOf(next)
          if (!wanted) return { error: "Write a few letters or numbers." }
          if (wanted !== slug) return onSlug?.(wanted)
        }}
      >
        <ParleyField label="End of the link" hint={slugOf(next) ? `It becomes ${base.replace(/^https?:\/\//, "")}${slugOf(next)}` : "Letters, numbers and hyphens."} value={next} maxLength={60} autoCapitalize="none" autoCorrect="off" spellCheck={false} onChange={(event) => setNext(event.target.value)} />
      </ParleyFormDialog>
    </div>
  )
}

/** A link as a code to scan, with a button that saves it as a picture. */
function ParleyLinkCode({ link, name, className }: { link: string; /** What it opens. The file is called this too. */ name: string; className?: string }) {
  const code = React.useRef<HTMLSpanElement>(null)
  const [error, setError] = React.useState("")

  async function download() {
    const drawing = code.current?.querySelector("svg")
    if (!drawing) return
    setError("")
    const saved = await attempt(() => saveAsPng(drawing, `${slugOf(name) || "form"}.png`), "The picture was not made. Take a screenshot of it instead.")
    if (!saved.ok) setError(saved.message)
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-4", className)}>
      <QrCode ref={code} value={link} label={`A code to scan. It opens ${name}.`} className="size-36 rounded-[14px] border border-line" />
      <ParleyButton kind="quiet" size="sm" onClick={download}>
        <DownloadIcon />
        Save the code
      </ParleyButton>
      <FieldError>{error}</FieldError>
    </div>
  )
}

/** Draws the code on a white square that is big enough to print. */
function saveAsPng(drawing: SVGSVGElement, file: string) {
  const side = 1024
  const copy = drawing.cloneNode(true) as SVGSVGElement
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg")
  copy.setAttribute("width", String(side))
  copy.setAttribute("height", String(side))
  copy.setAttribute("color", "#000000")
  return new Promise<void>((done, failed) => {
    const picture = new Image()
    picture.onerror = () => failed(new Error())
    picture.onload = () => {
      const canvas = document.createElement("canvas")
      canvas.width = canvas.height = side
      const pen = canvas.getContext("2d")
      if (!pen) return failed(new Error())
      pen.fillStyle = "#ffffff"
      pen.fillRect(0, 0, side, side)
      pen.drawImage(picture, 0, 0, side, side)
      canvas.toBlob((blob) => {
        if (!blob) return failed(new Error())
        saveFile(file, blob)
        done()
      })
    }
    picture.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`
  })
}

export { ParleyLinkCode, ParleyShareLink }
