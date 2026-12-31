import { Icon, push, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "chevron", as: "line", d: "M11.75 6.25L8.45 9.55Q8 10.16 7.55 9.55L4.25 6.25", stone: true },
]

/* The same dart as an arrow, a little shorter: it draws back, folds as it goes and springs home. */
const motion: IconMotion = {
  chevron: push("down", "8px 10.16px"),
}

function ChevronDownIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="chevron-down" {...props} />
}

export { ChevronDownIcon }
