"use client"

import { FORM_LANGUAGES } from "@/lib/form-words"
import { cn } from "@/lib/utils"
import { ChevronDownIcon } from "@/components/icons/chevron-down"
import { GlobeIcon } from "@/components/icons/globe"

/** Lets the person who answers pick a language. It is the list of the phone or the computer they are on, so it is the same everywhere. */
function ParleyLanguagePicker({ languages, value, onChange, label = "Language", className }: { languages: string[]; value: string; onChange: (language: string) => void; label?: string; className?: string }) {
  if (languages.length < 2) return null
  return (
    <span className={cn("relative inline-flex items-center rounded-(--corner) bg-page text-ink-2 hover:text-ink", className)}>
      <GlobeIcon aria-hidden play="none" className="pointer-events-none absolute start-2.5 size-4" />
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="h-10 cursor-pointer appearance-none rounded-[inherit] bg-transparent ps-8 pe-8 text-[15px] focus-visible:outline-2 focus-visible:outline-(--focus)">
        {languages.map((one) => (
          <option key={one} value={one} lang={one}>{FORM_LANGUAGES.find((language) => language.value === one)?.label ?? one}</option>
        ))}
      </select>
      <ChevronDownIcon aria-hidden play="none" className="pointer-events-none absolute end-2.5 size-3.5" />
    </span>
  )
}

export { ParleyLanguagePicker }
