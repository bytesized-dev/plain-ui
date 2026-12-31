import { Icon, push, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "chevron", as: "line", d: "M9.75 11.75L6.45 8.45Q5.84 8 6.45 7.55L9.75 4.25", stone: true },
]

/* The same dart as an arrow, a little shorter: it draws back, folds as it goes and springs home. */
const motion: IconMotion = {
  chevron: push("left", "5.84px 8px"),
}

function ChevronLeftIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="chevron-left" {...props} />
}

export { ChevronLeftIcon }
