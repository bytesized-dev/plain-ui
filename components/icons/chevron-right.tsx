import { Icon, push, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "chevron", as: "line", d: "M6.25 4.25L9.55 7.55Q10.16 8 9.55 8.45L6.25 11.75", stone: true },
]

/* The same dart as an arrow, a little shorter: it draws back, folds as it goes and springs home. */
const motion: IconMotion = {
  chevron: push("right", "10.16px 8px"),
}

function ChevronRightIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="chevron-right" {...props} />
}

export { ChevronRightIcon }
