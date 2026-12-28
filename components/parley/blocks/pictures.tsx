"use client"

import { cn } from "@/lib/utils"
import { parleyLook } from "@/components/parley/look"
import { PARLEY_ART, ParleyArt } from "@/components/parley/ui/art"
import { PopoverContent } from "@/components/ui/popover"

/** What a button in a Popover opens to pick a picture: the drawings, or the address of one of your own. */
function ParleyPictures({ value, onValueChange }: { value?: string; onValueChange: (picture: string) => void }) {
  return (
    <PopoverContent align="start" className={cn(parleyLook, "grid w-72 gap-3 rounded-[14px] p-3")}>
      <div role="group" aria-label="Drawings" className="grid grid-cols-4 gap-2">
        {PARLEY_ART.map(({ id, label }) => (
          <button key={id} type="button" aria-label={label} aria-pressed={value === id} onClick={() => onValueChange(id)} className="aspect-square cursor-pointer overflow-hidden rounded-[10px] focus-ring aria-pressed:shadow-[0_0_0_2px_var(--surface),0_0_0_4px_var(--brand)]">
            <ParleyArt src={id} />
          </button>
        ))}
      </div>
      <label className="grid gap-1.5 text-[13px] font-medium">
        Or the address of a picture
        <input type="url" defaultValue={value?.startsWith("art:") ? "" : value} placeholder="https://" onChange={(event) => /^https?:\/\/\S+\.\S+/.test(event.target.value) && onValueChange(event.target.value)} className="h-(--control) rounded-lg border border-line-field bg-field px-3 text-[16px] font-normal outline-none focus-ring md:text-[14px]" />
      </label>
    </PopoverContent>
  )
}

export { ParleyPictures }
