import { Icon, stretchY, swing, type IconDrawing, type IconMotion, type IconProps } from "@/components/icons/icon"

const drawing: IconDrawing = [
  { part: "board", as: "body", d: "M4.25 2.5h7.5c1.71 0 2.75 1.05 2.75 2.75v5.5c0 1.71-1.04 2.75-2.75 2.75h-7.5c-1.7 0-2.75-1.04-2.75-2.75v-5.5c0-1.7 1.05-2.75 2.75-2.75Z", low: true },
  { part: "one", as: "line", d: "M5 5.5v5", cut: true },
  { part: "two", as: "line", d: "M8 5.5V8", cut: true },
  { part: "three", as: "line", d: "M11 5.5v3.5", cut: true, stone: true },
]

/* The cards change length in turn as the board tips. */
const moving = swing(8)
const motion: IconMotion = {
  one: [moving, stretchY(0.4, "5px 5.4px")],
  two: [moving, stretchY(2, "8px 5.4px", { delay: 60 })],
  three: [moving, stretchY(0.4, "11px 5.4px", { delay: 120 })],
  board: moving,
}

function KanbanIcon(props: IconProps) {
  return <Icon drawing={drawing} motion={motion} data-sound="kanban" {...props} />
}

export { KanbanIcon }
