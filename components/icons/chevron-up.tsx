import { Icon, push, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "chevron", as: "line", d: "M4.25 9.75L7.55 6.45Q8 5.84 8.45 6.45L11.75 9.75", stone: true },
]

/* The same dart as an arrow, a little shorter: it draws back, folds as it goes and springs home. */
const motion: IconMotion = {
  chevron: push("up", "8px 5.84px"),
}

function ChevronUpIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="chevron-up" {...props} />
}

export { ChevronUpIcon }
