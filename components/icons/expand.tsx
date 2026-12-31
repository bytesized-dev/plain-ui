import { Icon, pull, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "in", as: "line", d: "M6.5 9.5l-3.6 3.6M2.5 10v2.5c0 .65.35 1 1 1H6" },
  { part: "out", as: "line", d: "M9.5 6.5l3.6-3.6M10 2.5h2.5c.65 0 1 .35 1 1V6", stone: true },
]

/* The corners are squeezed together, then shoot away from each other. */
const motion: IconMotion = {
  in: pull("down-left", "2.5px 13.5px"),
  out: pull("up-right", "13.5px 2.5px"),
}

function ExpandIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="expand" {...props} />
}

export { ExpandIcon }
