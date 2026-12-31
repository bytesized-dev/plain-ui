import { Icon, pull, span, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "line", as: "line", d: "M2 8h12" },
  { part: "left", as: "line", d: "M4.5 11L1.95 8.45Q1.34 8 1.95 7.55L4.5 5", joined: true, stone: true },
  { part: "right", as: "line", d: "M11.5 5L14.05 7.55Q14.66 8 14.05 8.45L11.5 11", joined: true, stone: true },
]

/* It is squeezed from both ends and springs wide. The line stretches between the two heads. */
const motion: IconMotion = {
  left: pull("left", "1.34px 8px"),
  line: span(12),
  right: pull("right", "14.66px 8px"),
}

function MoveHorizontalIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="move-horizontal" {...props} />
}

export { MoveHorizontalIcon }
