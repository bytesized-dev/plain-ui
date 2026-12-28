"use client"

import * as React from "react"

import { problemIn } from "@/lib/block-hooks"
import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { looksFrom, type FormKit } from "@/lib/form-kit"
import { isHex, START_THEME, type FormLogo } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { coloursOfPicture, ParleyLogoField } from "@/components/parley/blocks/logo-field"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyColor } from "@/components/parley/ui/color"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyLogo } from "@/components/parley/ui/logo"
import { ParleySegment } from "@/components/parley/ui/segment"
import { ParleyThemeCard } from "@/components/parley/ui/theme"
import { FieldError } from "@/components/ui/field"

/** What was found on a website. */
type ParleyBrandFound = { name?: string; logo?: string; colours: string[] }
type Way = "site" | "logo" | "colour"

/** Makes a brand kit from a website, a logo or one colour. It finds the colours and offers three looks that are easy to read. */
function ParleyKitStart({ onRead, onUpload, onMake, className }: { /** Reads the name, the logo and the colours of a website. Without it that way is not offered. */ onRead?: (address: string) => Promise<ParleyBrandFound | { error: string }>; onUpload?: (file: File) => Promise<{ src: string } | { error: string }>; onMake: (kit: Pick<FormKit, "name" | "theme" | "colours">) => SaveAnswer; className?: string }) {
  const [way, setWay] = React.useState<Way>(onRead ? "site" : "logo")
  const [name, setName] = React.useState("")
  const [logo, setLogo] = React.useState<FormLogo>()
  const [colours, setColours] = React.useState<string[]>([])
  const [main, setMain] = React.useState("")
  const [look, setLook] = React.useState("light")
  const [address, setAddress] = React.useState("")
  const [reading, setReading] = React.useState(false)
  const [making, setMaking] = React.useState(false)
  const [errors, setErrors] = React.useState<{ address?: string; name?: string; make?: string }>({})
  const [found, setFound] = React.useState("")
  const nameField = React.useRef<HTMLInputElement>(null)
  /* The last question wins, also when an older answer comes in after it. */
  const asked = React.useRef(0)
  const ids = React.useId()
  const looks = looksFrom(main, { logo })

  /* What someone does by hand wins over an answer that is still on its way. */
  function byHand() {
    asked.current++
    setReading(false)
  }
  function go(next: Way) {
    byHand()
    setWay(next)
    if (next === "colour" && !main) setMain(START_THEME.answer)
  }
  function take(list: string[], from: string) {
    setFound(list.length ? `${list.length === 1 ? "1 colour" : `${list.length} colours`} found in ${from}.` : `No colours found in ${from}. Press Colour to pick one.`)
    if (!list.length) return
    setColours(list)
    setMain(list[0])
  }
  async function read(event: React.FormEvent) {
    event.preventDefault()
    if (!onRead || reading) return
    const site = address.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "")
    if (!/^[^\s@:]+\.[^\s@:.]{2,}$/.test(site)) return setErrors({ address: "Write an address such as example.com." })
    const mine = ++asked.current
    setErrors({})
    setReading(true)
    const answer = await onRead(site).catch(() => ({ error: "We could not open it. Try again." }))
    if (mine !== asked.current) return
    setReading(false)
    if ("error" in answer) return setErrors({ address: problemIn(answer) || "We could not open it. Try again." })
    setLogo(answer.logo ? { src: answer.logo, alt: answer.name ?? "" } : undefined)
    setName((now) => now || answer.name || "")
    take(answer.colours, "your website")
  }
  async function change(next?: FormLogo) {
    const isNew = next && next.src !== logo?.src
    setLogo(next)
    if (!isNew) return
    const mine = ++asked.current
    setReading(false)
    const list = await coloursOfPicture(next.src)
    if (mine === asked.current) take(list, "your logo")
  }
  async function make(event: React.FormEvent) {
    event.preventDefault()
    if (making) return
    const theme = looks.find((one) => one.id === look) ?? looks[0]
    if (!name.trim()) {
      setErrors({ name: "Give it a name." })
      return nameField.current?.focus()
    }
    setErrors({})
    setMaking(true)
    const said = logo && !logo.alt.trim() ? { ...logo, alt: name.trim() } : logo
    const done = await attempt(() => onMake({ name: name.trim(), theme: { ...theme, ...(said && { logo: said }) }, colours: colours.includes(main) ? [main, ...colours.filter((one) => one !== main)] : [main, ...colours].slice(0, 10) }), "It was not saved. Try again.")
    /* When it worked another page is on its way, so a second press must not make a second kit. */
    if (done.ok) return
    setMaking(false)
    setErrors({ make: done.message })
  }

  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-7", className)}>
      <section aria-label="Where it comes from" className="grid grid-cols-[minmax(0,1fr)] gap-4 rounded-(--card-radius) border border-line bg-surface p-4 sm:p-5">
        <ParleySegment label="Start from" className="justify-self-start" options={[...(onRead ? [{ value: "site" as Way, label: "Website" }] : []), { value: "logo", label: "Logo" }, { value: "colour", label: "Colour" }]} value={way} onValueChange={go} />
        {way === "site" && (
          <form noValidate onSubmit={read} className="flex flex-wrap items-start gap-2">
            <ParleyField label="The address of your website" hideLabel type="url" inputMode="url" autoComplete="url" placeholder="example.com" maxLength={200} value={address} error={errors.address} onChange={(event) => setAddress(event.target.value)} className="min-w-52 flex-1" />
            <ParleyButton type="submit" pending={reading}>Find my colours</ParleyButton>
          </form>
        )}
        {way === "logo" && <ParleyLogoField value={logo} onUpload={onUpload} name={name} onValueChange={(next) => void change(next)} />}
        {way === "colour" && <ParleyColor label="Your main colour" value={main} onValueChange={(color) => (byHand(), setMain(color))} />}
        <p role="status" className="text-ink-2 empty:hidden">{way !== "colour" && found}</p>
        {way !== "colour" && colours.length > 1 && (
          <fieldset className="grid gap-2">
            <legend className="mb-2 text-[13.5px] font-medium">Main colour</legend>
            <div className="flex flex-wrap gap-2">
              {colours.map((color) => (
                <label key={color} className="relative flex h-9 cursor-pointer items-center gap-2 rounded-full border border-line-strong ps-1.5 pe-3 font-mono text-[13px] has-checked:border-ink has-checked:shadow-[inset_0_0_0_1px_var(--ink)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus)">
                  <input type="radio" name={`${ids}-main`} checked={main === color} onChange={() => (byHand(), setMain(color))} className="absolute inset-0 cursor-pointer opacity-0" />
                  <span aria-hidden style={{ background: color }} className="size-6 rounded-full border border-line-strong" />
                  {color}
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </section>
      {isHex(main) && (
        <form noValidate onSubmit={make} className="grid grid-cols-[minmax(0,1fr)] gap-6">
          <fieldset className="grid grid-cols-[minmax(0,1fr)]">
            <legend className="mb-3 text-[16px] font-medium">Pick a look</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {looks.map((one) => (
                <label key={one.id} className="group/look relative grid cursor-pointer gap-1.5 rounded-[14px]">
                  <input type="radio" name={`${ids}-look`} checked={look === one.id} onChange={() => setLook(one.id)} className="peer absolute inset-0 z-10 cursor-pointer opacity-0" />
                  <span style={{ background: one.page }} className="relative block overflow-hidden rounded-[14px] border border-line peer-checked:shadow-[0_0_0_2px_var(--page),0_0_0_4px_var(--brand)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-(--focus)">
                    <ParleyThemeCard theme={one} className={cn("h-32", logo && "pt-9")} />
                    {logo && <span aria-hidden style={{ color: one.ink }} className="absolute start-4 top-4"><ParleyLogo logo={{ ...logo, alt: "" }} className="h-5 max-w-20" /></span>}
                  </span>
                  <span className="px-1 text-[13px] text-ink-2 peer-checked:font-medium peer-checked:text-ink">{one.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <ParleyField ref={nameField} label="Name of the kit" value={name} maxLength={40} error={errors.name} onChange={(event) => setName(event.target.value)} className="max-w-sm" />
          <FieldError>{errors.make}</FieldError>
          <ParleyButton type="submit" size="lg" pending={making} className="justify-self-start">Make the kit</ParleyButton>
        </form>
      )}
    </div>
  )
}

export { ParleyKitStart, type ParleyBrandFound }
