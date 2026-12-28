import { contrast, inkOn, isHex, mixed, readableOn, START_THEME, type FormContent, type FormTheme } from "@/lib/form-model"

/* A brand kit: a look with a name and a logo that many forms share. */

export type FormKit = {
  id: string
  name: string
  theme: FormTheme
  /** The colours of the brand, to pick from. The first is the main one. */
  colours: string[]
  updatedAt: string
}

/** The look of a kit, for a form. A form keeps its own copy, so what people see never changes by surprise. */
export const themeOfKit = ({ id, name, theme }: Pick<FormKit, "id" | "name" | "theme">): FormTheme => ({ ...theme, id, name })

/** How a form stands to a kit: it has this look, an older one, or another look. */
export function kitState({ theme }: Pick<FormContent, "theme">, kit: FormKit): "same" | "old" | "other" {
  if (theme.id !== kit.id) return "other"
  const now = themeOfKit(kit)
  const keys = [...new Set([...Object.keys(theme), ...Object.keys(now)])] as (keyof FormTheme)[]
  /* Its name is not something people see. */
  return keys.every((key) => key === "name" || JSON.stringify(theme[key]) === JSON.stringify(now[key])) ? "same" : "old"
}

/** Three looks that go with one colour: on white, on a light shade of it, and on the colour itself. All are easy to read. */
export function looksFrom(color: string, more: Partial<FormTheme> = {}): FormTheme[] {
  if (!isHex(color)) return []
  const main = color.toLowerCase()
  const look = (id: string, name: string, page: string, ink: string, strong: string): FormTheme => {
    const button = contrast(strong, page) >= 3 ? strong : readableOn(strong, page, 3)
    return { ...START_THEME, ...more, id, name, page, ink: readableOn(ink, page, 7), answer: readableOn(strong, page), button }
  }
  return [
    look("light", "Light", "#ffffff", mixed(main, "#000000", 0.75), main),
    look("soft", "Soft", mixed(main, "#ffffff", 0.9), mixed(main, "#000000", 0.7), main),
    look("bold", "Bold", main, inkOn(main), inkOn(main)),
  ]
}

/** Colours someone typed or pasted, each once. "#f60" counts too. In a longer text a colour needs its # or a digit, so "add" and "500" are none. */
export function readColours(text: string) {
  const alone = /^\s*([0-9a-f]{6}|[0-9a-f]{3})\s*$/i.exec(text)
  const found = (alone ? [alone] : [...text.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b|\b(?=[a-f]*\d)([0-9a-f]{6})\b/gi)]).map(([, marked, bare]) => marked ?? bare).map((hex) => `#${hex.length === 3 ? [...hex].map((one) => one + one).join("") : hex}`.toLowerCase())
  return [...new Set(found)]
}

const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
const far = (a: string, b: string) => Math.hypot(...channels(a).map((one, n) => one - channels(b)[n]))
const strength = (hex: string) => Math.max(...channels(hex)) - Math.min(...channels(hex))

/** The colours a logo is made of, from its pixels as a canvas gives them. The strongest one that is used a lot comes first. */
export function coloursIn(pixels: ArrayLike<number>, most = 5) {
  const buckets = new Map<number, { count: number; sum: [number, number, number] }>()
  let seen = 0
  for (let at = 0; at + 3 < pixels.length; at += 4) {
    if (pixels[at + 3] < 200) continue
    seen++
    const [r, g, b] = [pixels[at], pixels[at + 1], pixels[at + 2]]
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5)
    const bucket = buckets.get(key) ?? { count: 0, sum: [0, 0, 0] }
    bucket.count++
    bucket.sum = [bucket.sum[0] + r, bucket.sum[1] + g, bucket.sum[2] + b]
    buckets.set(key, bucket)
  }
  const found: { hex: string; count: number }[] = []
  for (const { count, sum } of [...buckets.values()].sort((a, b) => b.count - a.count)) {
    /* The soft edges between two colours are not a colour of the logo. */
    if (count < seen * 0.015) break
    const hex = `#${sum.map((one) => Math.round(one / count).toString(16).padStart(2, "0")).join("")}`
    if (found.every((one) => far(one.hex, hex) > 48)) found.push({ hex, count })
  }
  /* White is most often the paper under it. */
  const own = found.filter(({ hex }) => far(hex, "#ffffff") > 40)
  const main = own.toSorted((a, b) => b.count * (30 + strength(b.hex)) - a.count * (30 + strength(a.hex)))[0]
  return [main, ...own.filter((one) => one !== main)].flatMap((one) => (one ? [one.hex] : [])).slice(0, most)
}
