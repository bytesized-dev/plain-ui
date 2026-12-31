import { Icon, pop, turn, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "arrows", as: "line", d: "M1.5 8A6.5 6.5 0 0 1 13.4 4.4M14 1.75v2.5c0 .5-.25.75-.75.75h-2.5" },
  { part: "arrows", as: "line", d: "M14.5 8A6.5 6.5 0 0 1 2.6 11.6M2 14.25v-2.5c0-.5.25-.75.75-.75h2.5", stone: true },
]

/* It winds back, both arrows draw in as they chase each other once round, and they spring out as they stop. */
const motion: IconMotion = {
  arrows: [turn(360), pop(0.86)],
}

function RefreshCwIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="refresh-cw" {...props} />
}

export { RefreshCwIcon }
