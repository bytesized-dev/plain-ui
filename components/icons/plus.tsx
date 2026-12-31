import { Icon, pop, turn, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "plus", as: "line", d: "M3 8h10" },
  { part: "plus", as: "line", d: "M8 3v10", joined: true, stone: true },
]

/* It winds back, gathers itself in half a turn and springs out where it was. */
const motion: IconMotion = {
  plus: [turn(180, "8px 8px", { duration: 760 }), pop(0.78, "8px 8px", { duration: 760 })],
}

function PlusIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="plus" {...props} />
}

export { PlusIcon }
