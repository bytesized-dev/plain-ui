import { Icon, pop, turn, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "cross", as: "line", d: "M4 4l8 8" },
  { part: "cross", as: "line", d: "M12 4l-8 8", joined: true, stone: true },
]

/* The same half turn as the plus. */
const motion: IconMotion = {
  cross: [turn(180, "8px 8px", { duration: 760 }), pop(0.78, "8px 8px", { duration: 760 })],
}

function XIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="x" {...props} />
}

export { XIcon }
