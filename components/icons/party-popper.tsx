import { Icon, nudge, pop, swing, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "cone", as: "body", d: "M4.9 6.35l4.75 4.75c.45.45.35.95-.25 1.2L2.9 14.4c-.95.35-1.65-.35-1.3-1.3L3.7 6.6c.25-.6.75-.7 1.2-.25Z" },
  { part: "streams", as: "line", d: "M8.25 7.25C9.6 6.1 9.9 4.5 9 2.5M8.75 7.75c1.5-.9 3.3-.6 5.25.75", low: true },
  { part: "bits", as: "line", d: "M11.75 5l1.5-1.5M5.25 2v.75M13.75 12.25v.75", stone: true },
]

/* It goes off, and the paper flies. */
const motion: IconMotion = {
  cone: nudge(-1.2, 1.2),
  streams: pop(1.4, "7px 9px", { delay: 40 }),
  bits: [pop(1.5, "7px 9px", { delay: 70 }), swing(12, "7px 9px")],
}

function PartyPopperIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="party-popper" {...props} />
}

export { PartyPopperIcon }
