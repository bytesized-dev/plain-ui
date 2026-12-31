import { themeOfKit, type FormKit } from "@/lib/form-kit"
import { START_THEME, type FormTheme } from "@/lib/form-model"

const theme = (id: string, name: string, [page, ink, answer, button]: string[], more: Partial<FormTheme> = {}): FormTheme => ({ ...START_THEME, id, name, page, ink, answer, button, ...more })

/* The looks a form can start from. Every one of them is easy to read: tests/form-model.test.ts checks that. */
export const THEMES: FormTheme[] = [
  START_THEME,
  theme("kiln", "Kiln", ["#fbf1e7", "#4a2317", "#a5431c", "#a5431c"], { font: "fraunces", picture: "/samples/parley/bowl.webp" }),
  theme("harbour", "Harbour", ["#eef4f4", "#17383f", "#1f6a70", "#17383f"], { font: "figtree", corners: "round" }),
  theme("night", "Night", ["#1c161d", "#f4f1f5", "#dba3f0", "#dba3f0"], { font: "dm-sans" }),
  theme("meadow", "Meadow", ["#f3f7ea", "#26381f", "#3f6a2c", "#3f6a2c"], { font: "bricolage", picture: "/samples/parley/leaves.webp" }),
  theme("sunrise", "Sunrise", ["#fff4ea", "#5a1f3a", "#b3401a", "#7c2f4a"], { font: "bricolage", corners: "round", align: "center" }),
  theme("ink", "Ink", ["#ffffff", "#111111", "#111111", "#111111"], { corners: "square" }),
  theme("letter", "Letter", ["#fdfbf5", "#2c2a24", "#5c4a1f", "#2c2a24"], { font: "fraunces", align: "center" }),
  theme("signal", "Signal", ["#f7e34a", "#1d1a05", "#1d1a05", "#1d1a05"], { font: "bricolage", corners: "square", size: "large" }),
  theme("terminal", "Terminal", ["#10201a", "#d8f3e4", "#7fe0ac", "#7fe0ac"], { font: "space-mono", corners: "square" }),
  theme("cobalt", "Cobalt", ["#1f3fbf", "#ffffff", "#ffe08a", "#ffe08a"], { font: "figtree", corners: "round" }),
  theme("blush", "Blush", ["#fdeef1", "#4d1c2e", "#a32a55", "#a32a55"], { font: "dm-sans", corners: "round" }),
]

/** A ready made look, or the look of one of your brand kits. */
export function themeOf(id: string, kits: FormKit[] = []) {
  const kit = kits.find((one) => one.id === id)
  return kit ? themeOfKit(kit) : (THEMES.find((one) => one.id === id) ?? START_THEME)
}
