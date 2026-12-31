import { Icon, swing, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "ring", as: "body", d: "M14.5 8a6.5 6.5 0 1 1 -13 0a6.5 6.5 0 1 1 13 0Z", low: true },
  { part: "hands", as: "line", d: "M8 4.5V8l2.25 1.5", cut: true, stone: true },
]

/* The hands tick to one side and tock to the other, and the clock rocks with them. */
const motion: IconMotion = {
  hands: swing(100),
  ring: swing(10),
}

function ClockIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="clock" {...props} />
}

export { ClockIcon }
