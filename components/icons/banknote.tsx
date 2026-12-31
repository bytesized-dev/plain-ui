import { Icon, pop, sway, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "note", as: "body", d: "M4 3.5h8c1.55 0 2.5 .95 2.5 2.5v4c0 1.55-.95 2.5-2.5 2.5h-8c-1.55 0-2.5-.95-2.5-2.5v-4c0-1.55 .95-2.5 2.5-2.5Z", low: true },
  { part: "seal", as: "body", d: "M10 8a2 2 0 1 1 -4 0a2 2 0 1 1 4 0Z", cut: true, stone: true },
  { part: "marks", as: "line", d: "M4 6.25v.1M12 9.65v.1", cut: true },
]

/* The note is snapped straight between two hands and waves. */
const waving = sway({ skew: -15 }, "8px 12.5px")
const motion: IconMotion = {
  note: waving,
  seal: [waving, pop(1.25)],
  marks: waving,
}

function BanknoteIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="banknote" {...props} />
}

export { BanknoteIcon }
