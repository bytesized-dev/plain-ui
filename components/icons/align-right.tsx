import { Icon, nudge, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "top", as: "line", d: "M2 3.5h12" },
  { part: "middle", as: "line", d: "M7 8h7", stone: true },
  { part: "bottom", as: "line", d: "M4 12.5h10" },
]

/* The short lines pull away from the right edge, fall back and bounce off it. */
const motion: IconMotion = {
  middle: nudge(-2.2, 0),
  bottom: nudge(-1.5, 0, { delay: 60 }),
  top: nudge(-1, 0, { delay: 100 }),
}

function AlignRightIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="align-right" {...props} />
}

export { AlignRightIcon }
