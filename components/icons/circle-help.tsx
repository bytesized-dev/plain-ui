import { Icon, hop, pop, swing, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "ring", as: "body", d: "M14.5 8a6.5 6.5 0 1 1 -13 0a6.5 6.5 0 1 1 13 0Z", low: true },
  { part: "mark", as: "line", d: "M6.25 6.25c.1-1.05.8-1.75 1.8-1.75 1.05 0 1.8.7 1.8 1.65C9.85 7.4 8 7.6 8 8.85", cut: true },
  { part: "dot", as: "dot", d: "M8.75 11.25a.75 .75 0 1 1 -1.5 0a.75 .75 0 1 1 1.5 0Z", cut: true, stone: true },
]

/* The question mark tilts its head both ways as its dot jumps. */
const motion: IconMotion = {
  mark: swing(22, "8px 9px"),
  dot: hop(1.2, "8px 12px"),
  ring: pop(0.9),
}

function CircleHelpIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="circle-help" {...props} />
}

export { CircleHelpIcon }
