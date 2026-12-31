import * as React from "react"
import "@fontsource-variable/bricolage-grotesque"
import "@fontsource-variable/dm-sans"
import "@fontsource-variable/fraunces"
import "@fontsource-variable/figtree"
import "@fontsource/space-mono"

import { inkOn, type FormTheme } from "@/lib/form-model"
import { cn } from "@/lib/utils"

const PARLEY_FONTS: { value: string; label: string; family: string }[] = [
  { value: "system", label: "Your device's own", family: "-apple-system,system-ui,'Segoe UI',Roboto,sans-serif" },
  { value: "figtree", label: "Figtree", family: "'Figtree Variable',sans-serif" },
  { value: "dm-sans", label: "DM Sans", family: "'DM Sans Variable',sans-serif" },
  { value: "bricolage", label: "Bricolage Grotesque", family: "'Bricolage Grotesque Variable',sans-serif" },
  { value: "fraunces", label: "Fraunces", family: "'Fraunces Variable',serif" },
  { value: "space-mono", label: "Space Mono", family: "'Space Mono',monospace" },
]

const corner = { square: "2px", soft: "10px", round: "22px" }
const scale = { small: "0.88", medium: "1", large: "1.16" }

/** The theme of a form as tokens, for the element around its questions. The form keeps its colours in light and in dark. */
function themeStyle(theme: FormTheme): React.CSSProperties {
  const mix = (color: string, part: number) => `color-mix(in srgb, ${color} ${part}%, ${theme.page})`
  const isDark = inkOn(theme.page) === "#ffffff"
  return {
    colorScheme: isDark ? "dark" : "light",
    fontFamily: PARLEY_FONTS.find((font) => font.value === theme.font)?.family,
    "--page": theme.page,
    "--field": theme.page,
    "--raised": theme.page,
    "--ink": theme.ink,
    "--ink-2": mix(theme.ink, 84),
    "--ink-3": mix(theme.ink, 72),
    "--brand": theme.answer,
    "--brand-ink": inkOn(theme.answer),
    "--focus": theme.answer,
    "--line": mix(theme.ink, 18),
    "--line-field": mix(theme.answer, 60),
    "--fill": mix(theme.answer, 7),
    "--hover": mix(theme.answer, 13),
    "--tint": mix(theme.answer, 18),
    "--button": theme.button,
    "--button-ink": inkOn(theme.button),
    "--danger-ink": isDark ? "#ffb4a8" : "#a3271c",
    "--corner": corner[theme.corners],
    "--scale": scale[theme.size],
    background: theme.page,
    color: theme.ink,
  } as React.CSSProperties
}

/** The line someone writes on. Its text is never under 16px, or a phone zooms in. */
const answerLine =
  "w-full min-w-0 rounded-none border-0 border-b-2 border-line-field bg-transparent py-2 text-[max(16px,calc(22px*var(--scale)))] leading-snug text-brand outline-none transition-colors placeholder:text-ink-3 focus:border-brand focus:shadow-[0_1px_0_var(--brand)] aria-invalid:border-(--danger-ink) forced-colors:focus:outline-2"
/** One thing to pick, with its input spread over it. */
const answerBox =
  "group/pick relative flex min-h-12 cursor-pointer items-center gap-3 rounded-(--corner) border border-line-field bg-fill px-3 py-2.5 text-[calc(16px*var(--scale))] leading-snug text-brand transition-colors hover:bg-hover has-checked:border-brand has-checked:bg-(--tint) has-checked:shadow-[inset_0_0_0_1px_var(--brand)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus)"
const answerInput = "absolute inset-0 size-full cursor-pointer appearance-none opacity-0"

/** A theme at a glance: a small question in its colours, with a line to answer on and its button. */
function ParleyThemeCard({ theme, title, className }: { theme: FormTheme; /** The question on it, such as the title of a form. */ title?: string; className?: string }) {
  const center = theme.align === "center"
  return (
    <span aria-hidden style={{ ...themeStyle(theme), backgroundClip: "padding-box" }} className={cn("flex h-24 flex-col justify-center gap-2.5 overflow-hidden px-4", center && "items-center text-center", className)}>
      <span className="line-clamp-2 text-[15px] leading-tight font-medium text-ink">{title || "Your question"}</span>
      <span className={cn("flex w-full items-end gap-3", center && "justify-center")}>
        <span className="w-full max-w-24 border-b border-line-field pb-0.5 text-[11px] leading-none text-brand">Answer</span>
        <span className="h-4 w-7 shrink-0 rounded-[calc(var(--corner)/3)] bg-(--button)" />
      </span>
    </span>
  )
}

export { answerBox, answerInput, answerLine, PARLEY_FONTS, ParleyThemeCard, themeStyle }
