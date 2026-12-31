"use client"

import * as React from "react"

import type { FormTheme } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { AlignCenterIcon } from "@/components/icons/align-center"
import { AlignLeftIcon } from "@/components/icons/align-left"
import { XIcon } from "@/components/icons/x"
import { ParleyLogoField } from "@/components/parley/blocks/logo-field"
import { ParleyPictures } from "@/components/parley/blocks/pictures"
import { lostBox, ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyColor } from "@/components/parley/ui/color"
import { ParleySegment } from "@/components/parley/ui/segment"
import { ParleySelect } from "@/components/parley/ui/select"
import { PARLEY_FONTS } from "@/components/parley/ui/theme"
import { Popover, PopoverTrigger } from "@/components/ui/popover"

/** A heading with what belongs under it, with a line over it when it is not the first. */
function ParleyFieldGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="grid grid-cols-[minmax(0,1fr)] gap-3 border-t border-line pt-4 first:border-0 first:pt-0">
      <h3 className="text-[13px] font-medium text-ink-2">{title}</h3>
      {children}
    </section>
  )
}

const COLOURS = [
  { part: "page", label: "Background" },
  { part: "ink", label: "Questions" },
  { part: "answer", label: "Answers" },
  { part: "button", label: "Buttons" },
] as const

/** Everything a look is made of: logo, colours, type, corners and a picture. */
function ParleyThemeFields({ theme, onEdit, swatches, name, onUpload }: { theme: FormTheme; /** `key` is the same while someone goes on with one thing. */ onEdit: (change: Partial<FormTheme>, key?: string) => void; /** The colours of the brand, one press away at each colour. */ swatches?: string[]; /** What a new logo says. */ name?: string; onUpload?: (file: File) => Promise<{ src: string } | { error: string }> }) {
  return (
    <>
      <ParleyFieldGroup title="Logo">
        <ParleyLogoField value={theme.logo} page={theme.page} name={name} onUpload={onUpload} onValueChange={(logo) => onEdit({ logo }, "logo")} />
      </ParleyFieldGroup>
      <ParleyFieldGroup title="Colours">
        {COLOURS.map(({ part, label }) => (
          <ParleyColor key={part} label={label} value={theme[part]} swatches={swatches} onValueChange={(color) => onEdit({ [part]: color }, part)} />
        ))}
      </ParleyFieldGroup>
      <ParleyFieldGroup title="Type">
        <ParleySelect show label="Font" options={PARLEY_FONTS.map(({ value, label }) => ({ value, label }))} value={theme.font} onValueChange={(font) => onEdit({ font })} />
        <ParleySegment label="Size of the text" options={[{ value: "small", label: "Small" }, { value: "medium", label: "Medium" }, { value: "large", label: "Large" }]} value={theme.size} onValueChange={(size) => onEdit({ size })} />
        <ParleySegment label="Where the text stands" options={[{ value: "start", label: "At the side", icon: <AlignLeftIcon /> }, { value: "center", label: "In the middle", icon: <AlignCenterIcon /> }]} value={theme.align} onValueChange={(align) => onEdit({ align })} />
      </ParleyFieldGroup>
      <ParleyFieldGroup title="Corners">
        <ParleySegment label="Corners" options={[{ value: "square", label: "Square" }, { value: "soft", label: "Soft" }, { value: "round", label: "Round" }]} value={theme.corners} onValueChange={(corners) => onEdit({ corners })} />
      </ParleyFieldGroup>
      <ParleyFieldGroup title="Picture">
        <div className="flex flex-wrap items-center gap-3">
          {theme.picture && <span className={cn("block h-14 w-20 shrink-0 overflow-hidden rounded-[10px]", lostBox)}><ParleyArt src={theme.picture} /></span>}
          <Popover>
            <PopoverTrigger asChild>
              <ParleyButton kind="outline">{theme.picture ? "Change the picture" : "Add a picture"}</ParleyButton>
            </PopoverTrigger>
            <ParleyPictures onUpload={onUpload} value={theme.picture} onValueChange={(picture) => onEdit({ picture }, "picture")} />
          </Popover>
          {theme.picture && (
            <ParleyButton kind="quiet" aria-label="Take the picture out" onClick={() => onEdit({ picture: undefined })}>
              <XIcon />
              Take it out
            </ParleyButton>
          )}
        </div>
      </ParleyFieldGroup>
    </>
  )
}

export { ParleyFieldGroup, ParleyThemeFields }
